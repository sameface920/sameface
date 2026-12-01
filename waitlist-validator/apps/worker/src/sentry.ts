import * as Sentry from "@sentry/node";
import crypto from "crypto";

const SENTRY_DSN = process.env.SENTRY_DSN_WORKER || process.env.SENTRY_DSN || "";
const APP_ENV = process.env.APP_ENV || process.env.NODE_ENV || "development";
const GIT_SHA = process.env.GIT_SHA || process.env.COMMIT_SHA || "local";
const SENTRY_SALT = process.env.SENTRY_SALT || "sameface_prod_sentry_salt_2026";

export const isWorkerSentryEnabled = Boolean(SENTRY_DSN);

/**
 * Hash an identifier (userId, workspaceId) using SHA-256 with the server-side salt
 */
export function hashId(id: string): string {
  if (!id) return "anonymous";
  try {
    return crypto.createHash("sha256").update(`${id}:${SENTRY_SALT}`).digest("hex");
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
 * Scrub sensitive strings (emails, bearer tokens, signed URLs)
 */
export function scrubString(str: string): string {
  if (!str || typeof str !== "string") return str;
  return str
    .replace(BEARER_TOKEN_REGEX, "Bearer [REDACTED]")
    .replace(EMAIL_REGEX, "[EMAIL_REDACTED]")
    .replace(SIGNED_URL_REGEX, "[SIGNED_URL_REDACTED]");
}

/**
 * Worker Sentry event scrubber ensuring zero PII leak
 */
export function scrubWorkerEvent(event: Sentry.ErrorEvent, _hint?: Sentry.EventHint): Sentry.ErrorEvent | null {
  if (event.request) {
    if (event.request.headers) {
      delete event.request.headers["cookie"];
      delete event.request.headers["authorization"];
      delete event.request.headers["proxy-authorization"];
      delete event.request.headers["x-firebase-auth"];

      for (const [key, value] of Object.entries(event.request.headers)) {
        if (typeof value === "string") {
          event.request.headers[key] = scrubString(value);
        }
      }
    }

    delete event.request.cookies;

    if (event.request.data) {
      event.request.data = "[BODY_REDACTED_FOR_PRIVACY]";
    }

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

  // Ensure user email is never attached
  if (event.user) {
    delete event.user.email;
    delete event.user.username;
    delete event.user.ip_address;
    if (event.user.id !== undefined) {
      event.user.id = hashId(String(event.user.id));
    }
  }

  // Scrub message and exceptions
  if (event.message) {
    event.message = scrubString(event.message);
  }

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
 * Worker breadcrumb scrubber
 */
export function scrubWorkerBreadcrumb(breadcrumb: Sentry.Breadcrumb): Sentry.Breadcrumb | null {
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
 * Initialize Sentry for Cloud Run worker
 */
export function initWorkerSentry(): void {
  if (!isWorkerSentryEnabled) {
    // Sentry is completely disabled if SENTRY_DSN_WORKER is not set
    return;
  }

  const isProduction = APP_ENV === "production";

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: APP_ENV,
    release: GIT_SHA !== "local" ? `sameface-worker@${GIT_SHA}` : "sameface-worker@local",
    enabled: true,
    tracesSampleRate: isProduction ? 0.1 : 1.0,
    beforeSend: scrubWorkerEvent,
    beforeBreadcrumb: scrubWorkerBreadcrumb,
    ignoreErrors: [
      "AbortError",
      "The operation was aborted",
      "NetworkError when attempting to fetch resource",
    ],
  });
}

/**
 * Flush events before process termination
 */
export async function flushWorkerSentry(timeoutMs: number = 2000): Promise<boolean> {
  if (!isWorkerSentryEnabled) return true;
  try {
    return await Sentry.flush(timeoutMs);
  } catch {
    return false;
  }
}

export { Sentry };
