// ─────────────────────────────────────────────────────────────
// @sameface — CSP Violation Report Handler & Normalizer
// Parses legacy report-uri and Reporting API payloads.
// Normalizes fields, removes noise/extensions, deduplicates within 60s,
// scrubs samples, and logs via @sameface/logger as event csp.violation.
// ─────────────────────────────────────────────────────────────

import { logger } from "@sameface/logger";
import { scrub } from "@sameface/logger";

// ── Types ───────────────────────────────────────────────────

export interface RawLegacyCspReport {
  "csp-report"?: {
    "document-uri"?: string;
    referrer?: string;
    "violated-directive"?: string;
    "effective-directive"?: string;
    "original-policy"?: string;
    disposition?: string;
    "blocked-uri"?: string;
    "line-number"?: number;
    "column-number"?: number;
    "source-file"?: string;
    "status-code"?: number;
    "script-sample"?: string;
    [key: string]: unknown;
  };
}

export interface RawReportingApiItem {
  type?: string;
  age?: number;
  url?: string;
  user_agent?: string;
  body?: {
    documentURL?: string;
    effectiveDirective?: string;
    originalPolicy?: string;
    disposition?: string;
    blockedURL?: string;
    lineNumber?: number;
    columnNumber?: number;
    sourceFile?: string;
    statusCode?: number;
    sample?: string;
    [key: string]: unknown;
  };
}

export interface NormalizedViolation {
  directive: string;
  blockedOrigin: string;
  blockedPathPresent: boolean;
  documentPath: string;
  disposition: "report" | "enforce";
  sourceFileOrigin?: string;
  lineNumber?: number;
  columnNumber?: number;
  sample?: string;
  browserFamily: string;
  count: number;
}

// ── Constants ───────────────────────────────────────────────

export const MAX_BODY_BYTES = 10 * 1024; // 10 KB limit
export const DEDUP_WINDOW_MS = 60 * 1000; // 60 seconds
export const MAX_REPORTS_PER_MINUTE_GLOBAL = 1000;
export const MAX_REPORTS_PER_MINUTE_PER_IP = 100;

// Known noise schemes injected by browser extensions or internal browser masks
const NOISE_SCHEMES = [
  "chrome-extension:",
  "moz-extension:",
  "safari-extension:",
  "webkit-masked-url:",
  "extension:",
  "edge-extension:",
  "about:",
];

// ── Rate Limiting ───────────────────────────────────────────

interface RateCounter {
  count: number;
  resetAt: number;
}

const ipRateLimits = new Map<string, RateCounter>();
let globalRateCounter: RateCounter = { count: 0, resetAt: Date.now() + 60000 };

/**
 * Checks in-memory rate limit for CSP reports.
 * TODO: Move to distributed Redis / Upstash in multi-region production.
 */
export function checkCspRateLimit(ip: string): { allowed: boolean } {
  const now = Date.now();

  // 1. Global limit check
  if (now > globalRateCounter.resetAt) {
    globalRateCounter = { count: 1, resetAt: now + 60000 };
  } else {
    globalRateCounter.count++;
    if (globalRateCounter.count > MAX_REPORTS_PER_MINUTE_GLOBAL) {
      return { allowed: false };
    }
  }

  // 2. Per-IP limit check
  const ipKey = ip || "unknown_ip";
  const record = ipRateLimits.get(ipKey);
  if (!record || now > record.resetAt) {
    ipRateLimits.set(ipKey, { count: 1, resetAt: now + 60000 });
    return { allowed: true };
  }

  record.count++;
  if (record.count > MAX_REPORTS_PER_MINUTE_PER_IP) {
    return { allowed: false };
  }

  return { allowed: true };
}

// ── User Agent Coarse Normalizer ────────────────────────────

export function extractBrowserFamily(ua?: string | null): string {
  if (!ua) return "Other";
  const lower = ua.toLowerCase();
  if (lower.includes("edg/")) return "Edge";
  if (lower.includes("chrome") && !lower.includes("edg")) return "Chrome";
  if (lower.includes("safari") && !lower.includes("chrome")) return "Safari";
  if (lower.includes("firefox")) return "Firefox";
  return "Other";
}

// ── Origin & Path Extractors ────────────────────────────────

export function extractOriginAndPath(rawUrl?: string | null): {
  origin: string;
  path: string;
  hasSubPath: boolean;
  isExtensionNoise: boolean;
} {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { origin: "unknown", path: "/", hasSubPath: false, isExtensionNoise: false };
  }

  const trimmed = rawUrl.trim();

  // Check known extension / internal schemes
  for (const scheme of NOISE_SCHEMES) {
    if (trimmed.startsWith(scheme)) {
      return { origin: scheme.replace(":", ""), path: "/", hasSubPath: false, isExtensionNoise: true };
    }
  }

  // Special keywords
  if (
    trimmed === "inline" ||
    trimmed === "'inline'" ||
    trimmed === "eval" ||
    trimmed === "'eval'" ||
    trimmed === "self" ||
    trimmed === "'self'" ||
    trimmed === "data" ||
    trimmed === "data:" ||
    trimmed === "blob" ||
    trimmed === "blob:"
  ) {
    return { origin: trimmed.replace(/'/g, ""), path: "/", hasSubPath: false, isExtensionNoise: false };
  }

  try {
    const url = new URL(trimmed);
    const origin = url.origin;
    const path = url.pathname || "/";
    const hasSubPath = path !== "/" && path !== "";
    const isExtension = NOISE_SCHEMES.some((s) => origin.startsWith(s));
    return { origin, path, hasSubPath, isExtensionNoise: isExtension };
  } catch {
    // If not a parseable URL, return stripped token
    const stripped = trimmed.split(/[?#]/)[0];
    return { origin: stripped, path: "/", hasSubPath: false, isExtensionNoise: false };
  }
}

export function extractDocumentPath(rawDocUri?: string | null): string {
  if (!rawDocUri || typeof rawDocUri !== "string") return "/";
  try {
    const url = new URL(rawDocUri.trim());
    return url.pathname || "/";
  } catch {
    const stripped = rawDocUri.split(/[?#]/)[0];
    return stripped.startsWith("/") ? stripped : `/${stripped}`;
  }
}

// ── In-Memory Deduplication Aggregator ──────────────────────

interface AggregatedViolationRecord {
  violation: NormalizedViolation;
  firstSeen: number;
  lastSeen: number;
  count: number;
}

const aggregationMap = new Map<string, AggregatedViolationRecord>();

export function getAggregationKey(
  directive: string,
  blockedOrigin: string,
  documentPath: string
): string {
  return `${directive}|${blockedOrigin}|${documentPath}`;
}

/**
 * Flush aggregated violations that have completed their 60-second window,
 * or flush all if force is true (used for testing and shutdown).
 */
export function flushAggregatedViolations(force = false): NormalizedViolation[] {
  const now = Date.now();
  const flushed: NormalizedViolation[] = [];

  for (const [key, record] of aggregationMap.entries()) {
    if (force || now - record.firstSeen >= DEDUP_WINDOW_MS) {
      const summary = {
        ...record.violation,
        count: record.count,
      };

      // Emit log event through project structured logger
      logger.warn("csp.violation", {
        directive: summary.directive,
        blockedOrigin: summary.blockedOrigin,
        blockedPathPresent: summary.blockedPathPresent,
        documentPath: summary.documentPath,
        disposition: summary.disposition,
        count: summary.count,
        sample: summary.sample,
        sourceFileOrigin: summary.sourceFileOrigin,
        lineNumber: summary.lineNumber,
        columnNumber: summary.columnNumber,
        browserFamily: summary.browserFamily,
      });

      flushed.push(summary);
      aggregationMap.delete(key);
    }
  }

  return flushed;
}

/**
 * Record a normalized violation into the 60-second deduplication aggregator.
 */
export function recordViolation(violation: NormalizedViolation): {
  isNew: boolean;
  currentCount: number;
} {
  const key = getAggregationKey(
    violation.directive,
    violation.blockedOrigin,
    violation.documentPath
  );
  const now = Date.now();
  const existing = aggregationMap.get(key);

  if (!existing || now - existing.firstSeen >= DEDUP_WINDOW_MS) {
    // If an older entry was waiting, flush it
    if (existing) {
      flushAggregatedViolations(true);
    }

    aggregationMap.set(key, {
      violation,
      firstSeen: now,
      lastSeen: now,
      count: 1,
    });

    // Log the initial occurrence immediately with count: 1 so no serverless lambda drops it
    logger.warn("csp.violation", {
      directive: violation.directive,
      blockedOrigin: violation.blockedOrigin,
      blockedPathPresent: violation.blockedPathPresent,
      documentPath: violation.documentPath,
      disposition: violation.disposition,
      count: 1,
      sample: violation.sample,
      sourceFileOrigin: violation.sourceFileOrigin,
      lineNumber: violation.lineNumber,
      columnNumber: violation.columnNumber,
      browserFamily: violation.browserFamily,
    });

    return { isNew: true, currentCount: 1 };
  }

  // Duplicate within window: increment counter
  existing.count++;
  existing.lastSeen = now;
  return { isNew: false, currentCount: existing.count };
}

// ── Raw Payload Parser & Normalizer ─────────────────────────

export function parseAndNormalizeCspPayload(
  rawBody: unknown,
  userAgentHeader?: string | null
): NormalizedViolation[] {
  if (!rawBody || typeof rawBody !== "object") return [];

  const browserFamily = extractBrowserFamily(userAgentHeader);
  const violations: NormalizedViolation[] = [];

  // Helper to normalize one violation data point
  const processEntry = (
    directiveRaw?: string,
    blockedUriRaw?: string,
    documentUriRaw?: string,
    dispositionRaw?: string,
    sourceFileRaw?: string,
    lineNum?: number,
    colNum?: number,
    sampleRaw?: string
  ) => {
    const directive = (directiveRaw || "unknown").toLowerCase().trim();
    const { origin: blockedOrigin, hasSubPath: blockedPathPresent, isExtensionNoise: blockedNoise } =
      extractOriginAndPath(blockedUriRaw);

    const { origin: sourceOrigin, isExtensionNoise: sourceNoise } =
      extractOriginAndPath(sourceFileRaw);

    // Ignore extension noise or webkit-masked-url
    if (blockedNoise || sourceNoise) {
      return;
    }

    const documentPath = extractDocumentPath(documentUriRaw);
    const disposition = dispositionRaw === "enforce" ? "enforce" : "report";

    // Sample: first 40 characters ONLY IF directive is script-src, then scrubbed
    let scrubbedSample: string | undefined;
    if (sampleRaw && typeof sampleRaw === "string" && directive.includes("script")) {
      const truncated = sampleRaw.slice(0, 40);
      const scrubbed = scrub(truncated);
      scrubbedSample = typeof scrubbed === "string" ? scrubbed : undefined;
    }

    const item: NormalizedViolation = {
      directive,
      blockedOrigin,
      blockedPathPresent,
      documentPath,
      disposition,
      sourceFileOrigin: sourceOrigin !== "unknown" ? sourceOrigin : undefined,
      lineNumber: typeof lineNum === "number" ? lineNum : undefined,
      columnNumber: typeof colNum === "number" ? colNum : undefined,
      sample: scrubbedSample,
      browserFamily,
      count: 1,
    };

    violations.push(item);
  };

  // Case 1: Reporting API Array format [ { type: "csp-violation", body: { ... } } ]
  if (Array.isArray(rawBody)) {
    for (const item of rawBody) {
      if (typeof item === "object" && item !== null) {
        const body = (item as RawReportingApiItem).body || (item as Record<string, unknown>);
        processEntry(
          (body.effectiveDirective as string) || (body["effective-directive"] as string) || (body.violatedDirective as string),
          (body.blockedURL as string) || (body["blocked-uri"] as string),
          (body.documentURL as string) || (body["document-uri"] as string) || (item.url as string),
          (body.disposition as string),
          (body.sourceFile as string) || (body["source-file"] as string),
          (body.lineNumber as number) || (body["line-number"] as number),
          (body.columnNumber as number) || (body["column-number"] as number),
          (body.sample as string) || (body["script-sample"] as string)
        );
      }
    }
    return violations;
  }

  // Case 2: Legacy report-uri format { "csp-report": { ... } }
  const obj = rawBody as Record<string, unknown>;
  const cspReport = (obj["csp-report"] as Record<string, unknown>) || obj;

  processEntry(
    (cspReport["effective-directive"] as string) || (cspReport["violated-directive"] as string) || (cspReport.effectiveDirective as string),
    (cspReport["blocked-uri"] as string) || (cspReport.blockedURL as string),
    (cspReport["document-uri"] as string) || (cspReport.documentURL as string),
    (cspReport.disposition as string),
    (cspReport["source-file"] as string) || (cspReport.sourceFile as string),
    (cspReport["line-number"] as number) || (cspReport.lineNumber as number),
    (cspReport["column-number"] as number) || (cspReport.columnNumber as number),
    (cspReport["script-sample"] as string) || (cspReport.sample as string)
  );

  return violations;
}

/**
 * Reset all in-memory rate limit and aggregation state (for test isolation).
 */
export function resetCspReportState(): void {
  ipRateLimits.clear();
  globalRateCounter = { count: 0, resetAt: Date.now() + 60000 };
  aggregationMap.clear();
}
