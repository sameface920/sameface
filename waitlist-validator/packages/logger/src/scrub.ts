// ─────────────────────────────────────────────────────────────
// @sameface/logger — PII Scrubber
// Safe-by-default deep scrubber for log payloads, Sentry events,
// and any other data that might accidentally contain secrets or PII.
// ─────────────────────────────────────────────────────────────

import crypto from "crypto";

// ── Configuration ───────────────────────────────────────────

const MAX_DEPTH = 6;
const MAX_KEYS = 50;
const MAX_ARRAY_ITEMS = 20;
const MAX_STRING_LEN = 500;
const MAX_LINE_BYTES = 8192;
const MAX_FIELD_NAME_LEN = 64;
const MAX_STACK_LINES = 10;
const MAX_CAUSE_DEPTH = 3;

// Valid field name: ASCII letters, digits, underscores, dots, dashes
const VALID_FIELD_NAME = /^[a-zA-Z0-9_.\-]+$/;

// ── Key-based redaction ─────────────────────────────────────

const DEFAULT_SENSITIVE_KEYS = new Set([
  "password", "passwd", "secret", "token", "authorization", "auth", "cookie",
  "set-cookie", "session", "apikey", "api_key", "idtoken", "refresh",
  "bearer", "signature", "stripe-signature",
  "email", "phone", "address", "ip", "name", "displayname",
  "script", "prompt", "text", "content", "body", "description",
]);

// Keys where we keep a length + hash marker instead of full "[redacted]"
const CONTENT_LIKE_KEYS = new Set([
  "script", "prompt", "text", "content", "body", "description",
]);

let _extraSensitiveKeys = new Set<string>();

/**
 * Add extra keys to the sensitive-key set at startup.
 * The default set is always applied in addition.
 */
export function addSensitiveKeys(keys: string[]): void {
  for (const k of keys) {
    _extraSensitiveKeys.add(k.toLowerCase());
  }
}

function isSensitiveKey(key: string): boolean {
  const lower = key.toLowerCase();
  // Check exact match and substring match
  if (DEFAULT_SENSITIVE_KEYS.has(lower) || _extraSensitiveKeys.has(lower)) return true;
  for (const sk of DEFAULT_SENSITIVE_KEYS) {
    if (lower.includes(sk)) return true;
  }
  for (const sk of _extraSensitiveKeys) {
    if (lower.includes(sk)) return true;
  }
  return false;
}

function isContentLikeKey(key: string): boolean {
  const lower = key.toLowerCase();
  for (const ck of CONTENT_LIKE_KEYS) {
    if (lower.includes(ck)) return true;
  }
  return false;
}

function contentHash(val: string): string {
  try {
    return crypto.createHash("md5").update(val).digest("hex").slice(0, 8);
  } catch {
    return "??";
  }
}

// ── Value-based redaction patterns ──────────────────────────

const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
const JWT_RE = /eyJ[a-zA-Z0-9_-]{10,}\.eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_\-]+/g;
const BEARER_RE = /Bearer\s+[a-zA-Z0-9._~+/=\-]{20,}/gi;
const STRIPE_KEY_RE = /(?:sk_|rk_|pk_|whsec_)[a-zA-Z0-9_]{10,}/g;
const FIREBASE_KEY_RE = /AIza[a-zA-Z0-9_\-]{30,45}/g;
const PRIVATE_KEY_RE = /-----BEGIN[A-Z\s]+PRIVATE KEY-----[\s\S]*?-----END[A-Z\s]+PRIVATE KEY-----/g;
const LONG_HEX_RE = /\b[0-9a-fA-F]{40,}\b/g;
const LONG_BASE64_RE = /\b[A-Za-z0-9+/=]{40,}\b/g;
const CARD_RE = /(?:^|(?<=[^0-9]))(\d{4}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4})(?![0-9])/g;
const PHONE_RE = /(?:^|(?<=[^0-9]))(?:\+\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]\d{3}[\s.-]\d{4}(?![0-9])|\+\d{10,14}(?![0-9])/g;
const URL_WITH_QS_RE = /(https?:\/\/[^\s"']+)\?([^\s"']+)/g;
const SIGNED_URL_PARAMS_RE = /\b(X-Amz-Signature|X-Amz-Credential|X-Goog-Signature|token|signature|Expires|key)=[^\s&"']+/gi;

// IPv4 and IPv6
const IPV4_RE = /\b(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g;
const IPV6_RE = /\b([0-9a-fA-F]{1,4}:){3,7}[0-9a-fA-F]{1,4}\b/g;

// Luhn check for credit card numbers
function luhnCheck(digits: string): boolean {
  const nums = digits.replace(/[\s\-]/g, "");
  if (nums.length < 13 || nums.length > 19 || !/^\d+$/.test(nums)) return false;
  let sum = 0;
  let alternate = false;
  for (let i = nums.length - 1; i >= 0; i--) {
    let n = parseInt(nums[i], 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

/**
 * Scrub all known PII/secret patterns from a string value.
 */
function scrubStringValue(str: string): string {
  if (!str || typeof str !== "string") return str;

  let result = str;

  // Order matters: longer patterns first to avoid partial matches

  // Private key blocks
  result = result.replace(PRIVATE_KEY_RE, "[private-key]");

  // JWTs (before generic base64)
  result = result.replace(JWT_RE, "[jwt]");

  // Bearer tokens
  result = result.replace(BEARER_RE, "[bearer]");

  // Stripe keys
  result = result.replace(STRIPE_KEY_RE, "[stripe-key]");

  // Firebase/Google API keys
  result = result.replace(FIREBASE_KEY_RE, "[google-api-key]");

  // Signed URL parameters
  result = result.replace(SIGNED_URL_PARAMS_RE, "$1=[redacted]");

  // URLs with query strings (keep path, drop query)
  result = result.replace(URL_WITH_QS_RE, "$1?[url-query-removed]");

  // Email addresses
  result = result.replace(EMAIL_RE, "[email]");

  // Credit card numbers (Luhn validated)
  result = result.replace(CARD_RE, (match) => {
    return luhnCheck(match) ? "[card]" : match;
  });

  // Phone numbers (basic heuristic)
  result = result.replace(PHONE_RE, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length >= 10 && digits.length <= 15) return "[phone]";
    return match;
  });

  // IPv4 addresses: truncate last octet
  result = result.replace(IPV4_RE, (_match, p1, p2, p3) => {
    return `${p1}.${p2}.${p3}.xxx`;
  });

  // IPv6 addresses: keep first 48 bits (3 groups)
  result = result.replace(IPV6_RE, (match) => {
    const groups = match.split(":");
    if (groups.length >= 3) {
      return groups.slice(0, 3).join(":") + "::[ip6-truncated]";
    }
    return "[ipv6]";
  });

  // Long hex strings that look like secrets (after other patterns)
  result = result.replace(LONG_HEX_RE, (match) => {
    if (new Set(match.toLowerCase()).size < 6) return match;
    return "[secret-hex]";
  });

  // Long base64 strings that look like secrets
  result = result.replace(LONG_BASE64_RE, (match) => {
    // Skip if it looks like a normal word
    if (/^[a-zA-Z]+$/.test(match)) return match;
    return "[secret-b64]";
  });

  return result;
}

// ── Control character escaping (prevent log injection) ──────

const CONTROL_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

function escapeControlChars(str: string): string {
  // Replace newlines with escaped versions, strip other control chars
  return str
    .replace(/\r\n/g, "\\n")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\n")
    .replace(CONTROL_RE, "");
}

// ── Error serialization ─────────────────────────────────────

interface SerializedError {
  name: string;
  message: string;
  stack?: string;
  code?: string;
  cause?: SerializedError;
}

function serializeError(err: unknown, depth = 0): SerializedError | string {
  if (depth > MAX_CAUSE_DEPTH) return "[cause-chain-truncated]";

  if (!(err instanceof Error)) {
    if (typeof err === "string") return scrubStringValue(err);
    return "[non-error-object]";
  }

  const result: SerializedError = {
    name: err.name || "Error",
    message: scrubStringValue(err.message || ""),
  };

  // Limited stack trace lines, scrubbed
  if (err.stack) {
    const lines = err.stack.split("\n").slice(0, MAX_STACK_LINES);
    result.stack = escapeControlChars(scrubStringValue(lines.join("\n")));
  }

  // Error code
  const anyErr = err as unknown as Record<string, unknown>;
  if (typeof anyErr.code === "string" || typeof anyErr.code === "number") {
    result.code = String(anyErr.code);
  }

  // Axios/fetch error: extract only safe metadata
  if (anyErr.response && typeof anyErr.response === "object") {
    const resp = anyErr.response as Record<string, unknown>;
    result.code = result.code || String(resp.status || resp.statusCode || "");
    // Never include response data, headers, or config
  }

  if (anyErr.config && typeof anyErr.config === "object") {
    // Axios config contains headers and body — never serialize it
    // Extract only the URL path
    const config = anyErr.config as Record<string, unknown>;
    if (typeof config.url === "string") {
      try {
        const u = new URL(config.url, "http://localhost");
        (result as unknown as Record<string, unknown>).requestPath = u.pathname;
      } catch {
        // skip
      }
    }
  }

  // Cause chain
  if (err.cause) {
    result.cause = serializeError(err.cause, depth + 1) as SerializedError;
  }

  return result;
}

// ── Deep scrubber ───────────────────────────────────────────

function scrubDeep(
  value: unknown,
  depth: number,
  seen: WeakSet<object>,
  parentKey?: string,
): unknown {
  // Null/undefined pass through
  if (value === null || value === undefined) return value;

  // Primitives
  if (typeof value === "boolean" || typeof value === "number") return value;
  if (typeof value === "bigint") return `[BigInt:${value.toString()}]`;
  if (typeof value === "symbol") return `[Symbol:${value.description || "?"}]`;
  if (typeof value === "function") return "[function]";

  // String processing
  if (typeof value === "string") {
    // Key-based redaction (from parent key)
    if (parentKey && isSensitiveKey(parentKey)) {
      if (isContentLikeKey(parentKey)) {
        return `[redacted:len=${value.length},h=${contentHash(value)}]`;
      }
      return "[redacted]";
    }
    // Value-based scrubbing
    let scrubbed = scrubStringValue(value);
    // Truncate
    if (scrubbed.length > MAX_STRING_LEN) {
      scrubbed = scrubbed.slice(0, MAX_STRING_LEN) + `[truncated:${scrubbed.length}]`;
    }
    return escapeControlChars(scrubbed);
  }

  // Depth limit
  if (depth >= MAX_DEPTH) return "[depth-limit]";

  // Object type checks
  if (typeof value !== "object") return "[unknown-type]";

  // Buffer / TypedArray
  if (Buffer.isBuffer(value)) return `[Buffer:${value.length}]`;
  if (ArrayBuffer.isView(value)) return `[TypedArray:${(value as Uint8Array).byteLength}]`;

  // Circular reference detection
  if (seen.has(value as object)) return "[circular]";
  seen.add(value as object);

  // Error objects
  if (value instanceof Error) {
    return serializeError(value);
  }

  // Arrays
  if (Array.isArray(value)) {
    const items = value.slice(0, MAX_ARRAY_ITEMS);
    const result = items.map((item, i) => scrubDeep(item, depth + 1, seen, parentKey));
    if (value.length > MAX_ARRAY_ITEMS) {
      result.push(`[...${value.length - MAX_ARRAY_ITEMS} more items]`);
    }
    return result;
  }

  // Plain objects
  const result: Record<string, unknown> = {};
  const keys = Object.keys(value as Record<string, unknown>);
  let keyCount = 0;

  for (const key of keys) {
    if (keyCount >= MAX_KEYS) {
      result["__truncated"] = `${keys.length - MAX_KEYS} more keys`;
      break;
    }

    // Validate field name
    if (key.length > MAX_FIELD_NAME_LEN || !VALID_FIELD_NAME.test(key)) {
      continue; // Drop invalid field names
    }

    try {
      const val = (value as Record<string, unknown>)[key];
      result[key] = scrubDeep(val, depth + 1, seen, key);
    } catch {
      result[key] = "[access-error]";
    }

    keyCount++;
  }

  return result;
}

// ── Public API ──────────────────────────────────────────────

/**
 * Deep-scrub a value for safe logging.
 * Removes PII, secrets, tokens, and sensitive content.
 * Handles circular references, depth limits, and size limits.
 *
 * @param value - Any value to scrub (objects, arrays, strings, errors, etc.)
 * @returns Scrubbed value safe for logging and telemetry
 */
export function scrub<T>(value: T): T {
  try {
    const seen = new WeakSet<object>();
    return scrubDeep(value, 0, seen) as T;
  } catch {
    return "[scrub-error]" as unknown as T;
  }
}

/**
 * Scrub a value and serialize to a JSON string with size limit.
 */
export function scrubToJSON(value: unknown): string {
  try {
    const scrubbed = scrub(value);
    let json = JSON.stringify(scrubbed);
    if (json && json.length > MAX_LINE_BYTES) {
      json = json.slice(0, MAX_LINE_BYTES - 50) + ',"__truncated":"line-size-limit"}';
    }
    return json || "{}";
  } catch {
    return '{"__error":"serialization-failed"}';
  }
}

/**
 * Scrub a string value directly (for use in Sentry beforeSend, etc.)
 */
export { scrubStringValue as scrubString };

/**
 * Serialize an error safely for structured logging.
 */
export { serializeError };
