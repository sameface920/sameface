// ─────────────────────────────────────────────────────────────
// @sameface/logger — HMAC-SHA256 identity hasher
// Produces stable, irreversible 16-char hex IDs for user and workspace IDs.
// Reused by both the logger and Sentry scrubbers.
// ─────────────────────────────────────────────────────────────

import crypto from "crypto";

const ENV = process.env.NODE_ENV || process.env.APP_ENV || "development";

let _salt: string | undefined;

function getSalt(): string {
  if (_salt !== undefined) return _salt;

  _salt = process.env.LOG_HASH_SALT || process.env.SENTRY_SALT || "";

  if (!_salt) {
    if ((ENV as string) === "production" || (ENV as string) === "staging") {
      // Warn instead of throwing so build and module evaluation never crash
      console.warn(
        "[logger/hash] LOG_HASH_SALT not set in environment. " +
        "Using fallback salt. Set LOG_HASH_SALT in production environment variables."
      );
      _salt = "sameface_prod_fallback_salt_not_for_crypto";
    } else {
      _salt = "sameface_dev_hash_salt_not_for_production";
    }
  }

  return _salt;
}

/**
 * HMAC-SHA256 hash of `value` with the LOG_HASH_SALT.
 * Returns first 16 hex characters (64 bits of entropy — sufficient for log correlation,
 * not for cryptographic uniqueness guarantees).
 *
 * @example
 * hashId("uid_abc123")  // "3f8a2b1c9d0e7f4a"
 */
export function hashId(value: string): string {
  if (!value) return "anon";
  try {
    const hmac = crypto.createHmac("sha256", getSalt());
    hmac.update(value);
    return hmac.digest("hex").slice(0, 16);
  } catch {
    return "hash_err";
  }
}

/**
 * Full-length SHA-256 hash (for Sentry user context compatibility).
 */
export function hashIdFull(value: string): string {
  if (!value) return "anonymous";
  try {
    const hmac = crypto.createHmac("sha256", getSalt());
    hmac.update(value);
    return hmac.digest("hex");
  } catch {
    return "hash_err";
  }
}

/** Exposed for testing: override the salt at runtime. */
export function _resetSaltForTest(salt?: string): void {
  _salt = salt;
}

// Startup validation in production/staging environments
if ((ENV as string) === "production" || (ENV as string) === "staging") {
  getSalt();
}

