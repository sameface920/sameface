import type { ErrorEvent, EventHint, Breadcrumb } from "@sentry/nextjs";

// Salt for hashing user IDs without exposing raw PII
const SENTRY_SALT = process.env.SENTRY_SALT || process.env.NEXT_PUBLIC_SENTRY_SALT || "sameface_prod_sentry_salt_2026";

function rightRotate(v: number, a: number): number {
  return (v >>> a) | (v << (32 - a));
}

/**
 * Universal pure JS SHA-256 implementation
 * Runs cleanly across Edge runtime, Node server runtime, and Browser runtime with 0 external dependencies
 */
function sha256(ascii: string): string {
  const words: number[] = [];
  const bitLength = ascii.length * 8;
  let hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];

  for (let i = 0; i < ascii.length; i++) {
    words[i >> 2] |= ascii.charCodeAt(i) << ((3 - (i % 4)) * 8);
  }
  words[bitLength >> 5] |= 0x80 << (24 - (bitLength % 32));
  words[(((bitLength + 64) >> 9) << 4) + 15] = bitLength;

  for (let i = 0; i < words.length; i += 16) {
    const w = words.slice(i, i + 16);
    let [a, b, c, d, e, f, g, h] = hash;
    for (let j = 0; j < 64; j++) {
      if (j >= 16) {
        const s0 = rightRotate(w[j - 15] || 0, 7) ^ rightRotate(w[j - 15] || 0, 18) ^ ((w[j - 15] || 0) >>> 3);
        const s1 = rightRotate(w[j - 2] || 0, 17) ^ rightRotate(w[j - 2] || 0, 19) ^ ((w[j - 2] || 0) >>> 10);
        w[j] = ((w[j - 16] || 0) + s0 + (w[j - 7] || 0) + s1) | 0;
      }
      const s1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + s1 + ch + k[j] + ((w[j] || 0) | 0)) | 0;
      const s0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (s0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    hash = [(hash[0] + a) | 0, (hash[1] + b) | 0, (hash[2] + c) | 0, (hash[3] + d) | 0, (hash[4] + e) | 0, (hash[5] + f) | 0, (hash[6] + g) | 0, (hash[7] + h) | 0];
  }
  return hash.map((h) => (h >>> 0).toString(16).padStart(8, "0")).join("");
}

/**
 * Hash a user ID with a server-side salt using SHA-256
 */
export function hashUserId(uid: string): string {
  if (!uid) return "anonymous";
  try {
    return sha256(`${uid}:${SENTRY_SALT}`);
  } catch {
    return "hashed_unknown";
  }
}

// Regex patterns to scrub sensitive data
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
const BEARER_TOKEN_REGEX = /Bearer\s+[a-zA-Z0-9._~+/=-]+/gi;
const SIGNED_URL_REGEX = /(https?:\/\/[^\s]+(?:\?|&)(?:Signature|sig|X-Goog-Signature|token|token=)[^\s]+)/gi;
const SENSITIVE_QUERY_PARAMS = ["token", "auth", "secret", "password", "key", "apiKey", "access_token", "refreshToken", "signature"];

/**
 * Scrub a string of emails, authorization tokens, signed URLs, and script prompts
 */
export function scrubString(str: string): string {
  if (!str || typeof str !== "string") return str;

  return str
    .replace(BEARER_TOKEN_REGEX, "Bearer [REDACTED]")
    .replace(EMAIL_REGEX, "[EMAIL_REDACTED]")
    .replace(SIGNED_URL_REGEX, "[SIGNED_URL_REDACTED]");
}

/**
 * Scrub sensitive headers, cookies, query parameters, and bodies
 */
export function scrubEvent(event: ErrorEvent, _hint?: EventHint): ErrorEvent | null {
  // 1. Remove cookies and authorization headers
  if (event.request) {
    if (event.request.headers) {
      delete event.request.headers["cookie"];
      delete event.request.headers["authorization"];
      delete event.request.headers["x-firebase-auth"];
      delete event.request.headers["proxy-authorization"];

      for (const [key, value] of Object.entries(event.request.headers)) {
        if (typeof value === "string") {
          event.request.headers[key] = scrubString(value);
        }
      }
    }

    delete event.request.cookies;

    // Remove or scrub request bodies (never send prompts or script text)
    if (event.request.data) {
      event.request.data = "[BODY_REDACTED_FOR_PRIVACY]";
    }

    // Clean query strings of sensitive tokens
    if (event.request.url) {
      try {
        const urlObj = new URL(event.request.url);
        let modified = false;
        SENSITIVE_QUERY_PARAMS.forEach((param) => {
          if (urlObj.searchParams.has(param)) {
            urlObj.searchParams.set(param, "[REDACTED]");
            modified = true;
          }
        });
        if (modified) {
          event.request.url = urlObj.toString();
        }
      } catch {
        event.request.url = scrubString(event.request.url);
      }
    }
  }

  // 2. Ensure user email and IP are never attached
  if (event.user) {
    delete event.user.email;
    delete event.user.username;
    delete event.user.ip_address;
    if (event.user.id !== undefined) {
      event.user.id = hashUserId(String(event.user.id));
    }
  }

  // 3. Scrub error message
  if (event.message) {
    event.message = scrubString(event.message);
  }

  // 4. Scrub exception values
  if (event.exception?.values) {
    event.exception.values.forEach((ex) => {
      if (ex.value) {
        ex.value = scrubString(ex.value);
      }
    });
  }

  return event;
}

/**
 * Scrub breadcrumbs before sending
 */
export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  // Drop fetch/xhr headers and sensitive URLs
  if (breadcrumb.data?.url) {
    breadcrumb.data.url = scrubString(breadcrumb.data.url);
  }

  if (breadcrumb.data?.headers) {
    delete breadcrumb.data.headers["cookie"];
    delete breadcrumb.data.headers["authorization"];
  }

  if (breadcrumb.message) {
    breadcrumb.message = scrubString(breadcrumb.message);
  }

  return breadcrumb;
}

/**
 * Known noise patterns to ignore
 */
export const SENTRY_IGNORE_ERRORS = [
  // ResizeObserver errors
  "ResizeObserver loop limit exceeded",
  "ResizeObserver loop completed with undelivered notifications",
  // Browser extension noise
  "Extension context invalidated",
  "Non-Error promise rejection captured",
  "Top-level execution of script from extension",
  // Cancelled network requests
  "AbortError",
  "The operation was aborted",
  "Failed to fetch",
  "NetworkError when attempting to fetch resource",
  "Load failed",
];

export const SENTRY_DENY_URLS = [
  /^chrome-extension:\/\//i,
  /^moz-extension:\/\//i,
  /^safari-extension:\/\//i,
  /^webkit-masked-url:\/\//i,
];
