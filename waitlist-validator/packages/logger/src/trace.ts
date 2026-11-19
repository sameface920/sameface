// ─────────────────────────────────────────────────────────────
// @sameface/logger — W3C Trace Context & Distributed Tracing
// Implements W3C traceparent (version 00) format:
// 00-{traceId}-{spanId}-{flags}
// traceId: 32 hex chars (128 bits)
// spanId: 16 hex chars (64 bits)
// ─────────────────────────────────────────────────────────────

import crypto from "crypto";

export interface TraceContext {
  traceId: string;
  spanId: string;
  sampled: boolean;
  traceparent: string;
}

const W3C_TRACEPARENT_RE = /^00-([0-9a-fA-F]{32})-([0-9a-fA-F]{16})-([0-9a-fA-F]{2})$/;

/**
 * Generate a cryptographically random 32-hex character trace ID (128 bits).
 * Ensures the value is not all zeros per W3C specification.
 */
export function generateTraceId(): string {
  let id: string;
  do {
    id = crypto.randomBytes(16).toString("hex");
  } while (id === "00000000000000000000000000000000");
  return id;
}

/**
 * Generate a cryptographically random 16-hex character span ID (64 bits).
 * Ensures the value is not all zeros per W3C specification.
 */
export function generateSpanId(): string {
  let id: string;
  do {
    id = crypto.randomBytes(8).toString("hex");
  } while (id === "0000000000000000");
  return id;
}

/**
 * Format a W3C traceparent header string.
 */
export function formatTraceparent(
  traceId: string,
  spanId: string,
  sampled = true
): string {
  const flags = sampled ? "01" : "00";
  return `00-${traceId}-${spanId}-${flags}`;
}

/**
 * Parse an incoming W3C traceparent header.
 * Returns null if the header is missing, malformed, or contains invalid version / all-zeros.
 */
export function parseTraceparent(header?: string | null): TraceContext | null {
  if (!header || typeof header !== "string") return null;

  const trimmed = header.trim();
  const match = trimmed.match(W3C_TRACEPARENT_RE);
  if (!match) return null;

  const [, traceId, spanId, flags] = match;

  // W3C spec forbids all-zero IDs
  if (
    traceId === "00000000000000000000000000000000" ||
    spanId === "0000000000000000"
  ) {
    return null;
  }

  const sampled = (parseInt(flags, 16) & 1) === 1;

  return {
    traceId: traceId.toLowerCase(),
    spanId: spanId.toLowerCase(),
    sampled,
    traceparent: `00-${traceId.toLowerCase()}-${spanId.toLowerCase()}-${flags}`,
  };
}

/**
 * Feature-detect active Sentry or OpenTelemetry trace context.
 * Does not create a hard dependency on @sentry or @opentelemetry packages.
 */
export function detectActiveTracing(): { traceId?: string; spanId?: string } | null {
  try {
    // 1. Check OpenTelemetry global API if registered
    const globalObj = globalThis as Record<string, unknown>;
    const otel = (globalObj["@opentelemetry/api"] || globalObj.otel) as Record<string, unknown> | undefined;
    if (otel && typeof (otel as any).trace?.getActiveSpan === "function") {
      const activeSpan = (otel as any).trace.getActiveSpan();
      if (activeSpan && typeof activeSpan.spanContext === "function") {
        const ctx = activeSpan.spanContext();
        if (ctx?.traceId && ctx?.spanId) {
          return { traceId: ctx.traceId, spanId: ctx.spanId };
        }
      }
    }

    // 2. Check Sentry global / SDK if registered
    const sentry = (globalObj.Sentry || (globalObj as any).__SENTRY__) as Record<string, unknown> | undefined;
    if (sentry && typeof (sentry as any).getActiveSpan === "function") {
      const activeSpan = (sentry as any).getActiveSpan();
      if (activeSpan && typeof activeSpan.spanContext === "function") {
        const ctx = activeSpan.spanContext();
        if (ctx?.traceId && ctx?.spanId) {
          return { traceId: ctx.traceId, spanId: ctx.spanId };
        }
      }
    }
  } catch {
    // Suppress detection errors safely
  }

  return null;
}

/**
 * Extract or generate a TraceContext:
 * 1. Active Sentry / OpenTelemetry span (if present)
 * 2. Incoming W3C traceparent header (if valid)
 * 3. Freshly generated traceId and spanId
 */
export function getOrCreateTrace(incomingHeader?: string | null): TraceContext {
  // 1. If incomingHeader is already a 32-hex traceId, preserve it
  if (incomingHeader && /^[0-9a-fA-F]{32}$/.test(incomingHeader.trim())) {
    const traceId = incomingHeader.trim().toLowerCase();
    const spanId = generateSpanId();
    return {
      traceId,
      spanId,
      sampled: true,
      traceparent: formatTraceparent(traceId, spanId, true),
    };
  }

  // 2. Detect active OpenTelemetry or Sentry span
  const active = detectActiveTracing();
  if (active?.traceId && active?.spanId) {
    return {
      traceId: active.traceId,
      spanId: active.spanId,
      sampled: true,
      traceparent: formatTraceparent(active.traceId, active.spanId, true),
    };
  }

  // 3. Parse incoming W3C header
  const parsed = parseTraceparent(incomingHeader);
  if (parsed) {
    return parsed;
  }

  // 4. Generate new IDs
  const traceId = generateTraceId();
  const spanId = generateSpanId();
  return {
    traceId,
    spanId,
    sampled: true,
    traceparent: formatTraceparent(traceId, spanId, true),
  };
}

/**
 * Inject W3C traceparent and x-trace-id into outgoing headers (e.g. HTTP, Pub/Sub, Cloud Tasks).
 */
export function injectTraceContext(
  headers: Record<string, string>,
  context: { traceId: string; spanId: string; sampled?: boolean }
): Record<string, string> {
  const traceparent = formatTraceparent(context.traceId, context.spanId, context.sampled ?? true);
  headers["traceparent"] = traceparent;
  headers["x-trace-id"] = context.traceId;
  return headers;
}
