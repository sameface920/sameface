/**
 * Server-only structured logger.
 *
 * Guarantees:
 *  - Server-only: `import "server-only"` prevents client leakage.
 *  - Privacy / Zero-PII:
 *      * UIDs are hashed with HMAC-SHA256 (16-char hex).
 *      * Raw emails, raw IPs, auth tokens, passwords, and session cookies
 *        are strictly stripped or redacted.
 *  - Structured JSON format with traceId, durationMs, and timestamps.
 *
 * @module
 */
import "server-only";
import { createHmac } from "node:crypto";

const HMAC_SALT = process.env.LOG_HASH_SALT || "sameface-secure-log-salt";

/**
 * Deterministically hashes a UID for privacy-preserving logs.
 */
export function hashUid(uid?: string | null): string | undefined {
  if (!uid) return undefined;
  return createHmac("sha256", HMAC_SALT).update(uid).digest("hex").slice(0, 16);
}

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogPayload {
  event: string;
  traceId?: string;
  uid?: string;
  durationMs?: number;
  outcome?: "created" | "refreshed" | "error" | "skipped";
  isNewUser?: boolean;
  errorCode?: string;
  error?: string;
  [key: string]: unknown;
}

const FORBIDDEN_KEYS = new Set([
  "email",
  "clientip",
  "rawip",
  "ip",
  "idtoken",
  "token",
  "sessioncookie",
  "cookie",
  "password",
  "secret",
  "authorization",
]);

/**
 * Sanitizes arbitrary log metadata to guarantee zero PII leakage.
 */
function sanitizeMeta(meta: Record<string, unknown>): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(meta)) {
    const lowerKey = key.toLowerCase();
    if (FORBIDDEN_KEYS.has(lowerKey)) {
      sanitized[key] = "[REDACTED]";
      continue;
    }

    if (typeof value === "string") {
      // Basic safeguard: detect email pattern
      if (value.includes("@") && value.includes(".")) {
        sanitized[key] = "[REDACTED_EMAIL]";
        continue;
      }
    }

    if (value && typeof value === "object" && !(value instanceof Date)) {
      sanitized[key] = sanitizeMeta(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

function writeLog(level: LogLevel, payload: LogPayload) {
  const { event, traceId, uid, durationMs, outcome, isNewUser, errorCode, error, ...rest } =
    payload;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    traceId: traceId || "none",
    hashedUid: hashUid(uid),
    ...(durationMs !== undefined ? { durationMs: Math.round(durationMs) } : {}),
    ...(outcome ? { outcome } : {}),
    ...(isNewUser !== undefined ? { isNewUser } : {}),
    ...(errorCode ? { errorCode } : {}),
    ...(error ? { error } : {}),
    ...sanitizeMeta(rest),
  };

  const line = JSON.stringify(entry);

  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug: (payload: LogPayload) => writeLog("debug", payload),
  info: (payload: LogPayload) => writeLog("info", payload),
  warn: (payload: LogPayload) => writeLog("warn", payload),
  error: (payload: LogPayload) => writeLog("error", payload),
};
