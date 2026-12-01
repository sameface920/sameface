// ─────────────────────────────────────────────────────────────
// @sameface — Content Security Policy & Security Headers Builder
// Implements baseline security headers, pure buildCsp(), buildHeaders(),
// and per-request nonce generation for the Sameface Next.js App Router app.
// ─────────────────────────────────────────────────────────────


// ── Types ───────────────────────────────────────────────────

export type AppEnvironment = "development" | "staging" | "production" | "test";
export type CspMode = "report-only" | "enforce" | "off";

export interface BuildCspOptions {
  nonce?: string;
  env?: AppEnvironment;
  mode?: CspMode;
  isPreview?: boolean;
  mediaOrigin?: string;
  r2UploadOrigin?: string;
  analyticsOrigins?: string[];
  firebaseAuthDomain?: string;
  extraScriptOrigins?: string[];
}

export interface BuildHeadersOptions extends BuildCspOptions {
  pathname?: string;
  includeSubdomains?: boolean;
  isApiOrHtml?: boolean;
}

// ── Named & Commented Allow-List Constants ────────────────────

/** Turnstile challenge & script widget from Cloudflare */
export const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

/** Google Identity / Firebase Auth helper scripts (required for popup window handshake) */
export const GOOGLE_APIS_SCRIPT_ORIGIN = "https://apis.google.com";

/** Vercel Live feedback and preview toolbar (allowed only in Vercel preview environments) */
export const VERCEL_LIVE_ORIGIN = "https://vercel.live";

/** Google user avatar images returned during Google OAuth login */
export const GOOGLE_USER_CONTENT_IMG_ORIGIN = "https://lh3.googleusercontent.com";

/** YouTube video poster thumbnails for cartoon video demonstrations on marketing pages */
export const YOUTUBE_IMG_ORIGIN = "https://i.ytimg.com";

/** Firebase Authentication REST & RPC endpoint */
export const FIREBASE_IDENTITY_TOOLKIT_ORIGIN = "https://identitytoolkit.googleapis.com";

/** Firebase Secure Token service for ID token refreshes */
export const FIREBASE_SECURE_TOKEN_ORIGIN = "https://securetoken.googleapis.com";

/** Google APIs general service endpoints */
export const GOOGLE_APIS_CONNECT_ORIGIN = "https://www.googleapis.com";

/** Cloud Firestore realtime database WebChannel & gRPC-Web connection */
export const FIRESTORE_CONNECT_ORIGIN = "https://firestore.googleapis.com";

/** Google Accounts authentication iframe for OAuth credential selector */
export const GOOGLE_ACCOUNTS_FRAME_ORIGIN = "https://accounts.google.com";

/** Stripe hosted checkout redirect target */
export const STRIPE_CHECKOUT_FORM_ORIGIN = "https://checkout.stripe.com";

/** Stripe customer billing portal redirect target */
export const STRIPE_BILLING_FORM_ORIGIN = "https://billing.stripe.com";

/** CSP Violation reporting API endpoint */
export const CSP_REPORT_URI = "/api/csp-report";
export const CSP_REPORT_ENDPOINT_NAME = "csp-endpoint";

// ── Origin Validation Helper ──────────────────────────────────

/**
 * Validates that an origin string is a well-formed HTTPS origin with no wildcards,
 * path (other than root), query string, or fragment.
 * Invalid or empty values return null with a warning.
 */
export function validateHttpsOrigin(
  rawOrigin: string | undefined | null,
  contextName = "origin"
): string | null {
  if (!rawOrigin || typeof rawOrigin !== "string") return null;
  const trimmed = rawOrigin.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") {
      console.warn(
        `[security/csp] Invalid ${contextName}: "${trimmed}". Must use https:// protocol.`
      );
      return null;
    }
    // Forbid wildcards in host
    if (url.hostname.includes("*")) {
      console.warn(
        `[security/csp] Invalid ${contextName}: "${trimmed}". Wildcards are forbidden.`
      );
      return null;
    }
    // Origin is strictly protocol + host (+ port if non-standard)
    return url.origin;
  } catch {
    console.warn(
      `[security/csp] Malformed ${contextName}: "${trimmed}". Expected a valid URL.`
    );
    return null;
  }
}

/**
 * Generates a cryptographically strong, base64-encoded nonce using crypto.randomUUID().
 */
export function generateNonce(): string {
  return Buffer.from(crypto.randomUUID()).toString("base64");
}

/**
 * Resolves the active CSP mode:
 * 1. Explicit argument if passed
 * 2. process.env.CSP_MODE ("report-only" | "enforce" | "off")
 * 3. Default: "off" in development, "report-only" in staging/production
 */
export function resolveCspMode(mode?: CspMode, env?: AppEnvironment): CspMode {
  if (mode) return mode;
  const envMode = process.env.CSP_MODE?.toLowerCase().trim();
  if (envMode === "report-only" || envMode === "enforce" || envMode === "off") {
    return envMode;
  }
  const resolvedEnv = env || (process.env.NODE_ENV as AppEnvironment) || "development";
  return resolvedEnv === "development" || resolvedEnv === "test" ? "off" : "report-only";
}

// ── Pure CSP Policy Builder ───────────────────────────────────

/**
 * Builds the Content Security Policy directive string.
 * Pure function: takes options and returns the formatted policy.
 */
export function buildCsp(options: BuildCspOptions = {}): string {
  const env: AppEnvironment =
    options.env ||
    (process.env.NEXT_PUBLIC_APP_ENV as AppEnvironment) ||
    (process.env.APP_ENV as AppEnvironment) ||
    (process.env.NODE_ENV as AppEnvironment) ||
    "development";

  const isDev = env === "development" || env === "test";
  const isPreview =
    options.isPreview ??
    (process.env.VERCEL_ENV === "preview" || process.env.NEXT_PUBLIC_VERCEL_ENV === "preview");

  const nonce = options.nonce;

  // 1. Resolve dynamic env origins
  const validatedMediaOrigin = validateHttpsOrigin(
    options.mediaOrigin ?? process.env.NEXT_PUBLIC_MEDIA_ORIGIN,
    "NEXT_PUBLIC_MEDIA_ORIGIN"
  );

  const validatedR2Origin = validateHttpsOrigin(
    options.r2UploadOrigin ?? process.env.R2_UPLOAD_ORIGIN,
    "R2_UPLOAD_ORIGIN"
  );

  const rawAnalytics =
    options.analyticsOrigins ??
    (process.env.ANALYTICS_ORIGINS ? process.env.ANALYTICS_ORIGINS.split(",") : []);

  const validatedAnalyticsOrigins: string[] = [];
  for (const item of rawAnalytics) {
    const val = validateHttpsOrigin(item, "ANALYTICS_ORIGINS");
    if (val && !validatedAnalyticsOrigins.includes(val)) {
      validatedAnalyticsOrigins.push(val);
    }
  }

  const rawAuthDomain =
    options.firebaseAuthDomain ?? process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;
  let validatedFirebaseAuthOrigin: string | null = null;
  if (rawAuthDomain) {
    const candidate = rawAuthDomain.startsWith("http")
      ? rawAuthDomain
      : `https://${rawAuthDomain}`;
    validatedFirebaseAuthOrigin = validateHttpsOrigin(
      candidate,
      "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN"
    );
  }

  // 2. Directives Construction

  // default-src: Strictly fallback to self
  const defaultSrc = ["'self'"];

  // script-src:
  // Nonce + strict-dynamic in modern browsers.
  // https: and 'unsafe-inline' are CSP3 backward-compatibility fallbacks ignored by CSP3 engines when a nonce is present.
  const scriptSrc: string[] = ["'self'"];

  if (nonce) {
    scriptSrc.push(`'nonce-${nonce}'`);
    scriptSrc.push("'strict-dynamic'");
  }

  // Cloudflare Turnstile & Google Identity
  scriptSrc.push(TURNSTILE_ORIGIN);
  scriptSrc.push(GOOGLE_APIS_SCRIPT_ORIGIN);

  // In development only, allow 'unsafe-eval' for React refresh.
  // NEVER include 'unsafe-eval' in staging or production.
  if (isDev) {
    scriptSrc.push("'unsafe-eval'");
  }

  // CSP3 backward-compatibility fallback (ignored when nonce + strict-dynamic is present)
  if (nonce) {
    scriptSrc.push("https:");
    scriptSrc.push("'unsafe-inline'");
  } else {
    // Static fallback without nonce (e.g. static marketing routes)
    scriptSrc.push("'unsafe-inline'");
  }

  // Vercel preview toolbar (preview only, never in production)
  if (isPreview) {
    scriptSrc.push(VERCEL_LIVE_ORIGIN);
  }

  // Extra script origins if supplied
  if (options.extraScriptOrigins) {
    for (const extra of options.extraScriptOrigins) {
      if (extra.includes("*")) {
        throw new Error(
          `[security/csp] Wildcards like "${extra}" are strictly forbidden in script-src.`
        );
      }
      const val = validateHttpsOrigin(extra, "extraScriptOrigins");
      if (val && !scriptSrc.includes(val)) {
        scriptSrc.push(val);
      }
    }
  }

  // Strict check: Refuse to build a policy containing wildcards like '*' or bare 'https:' without a nonce in script-src
  for (const src of scriptSrc) {
    if (src === "*" || src.startsWith("https:*") || src.startsWith("http:*")) {
      throw new Error(
        `[security/csp] Wildcard script sources like "${src}" are strictly forbidden in script-src.`
      );
    }
    // If not a nonce policy, 'https:' alone is a wildcard
    if (!nonce && src === "https:") {
      throw new Error(
        "[security/csp] Wildcard 'https:' in script-src is forbidden without a per-request nonce."
      );
    }
  }

  // style-src:
  // Phase 1 allows 'unsafe-inline' for Tailwind / emotion / dynamic CSS variables.
  // Tightening to nonces or hashes is planned after collecting report-only telemetry.
  const styleSrc = ["'self'", "'unsafe-inline'"];

  // img-src: Self, data URIs, blob URIs, Google user profile avatars, YouTube thumbnails, and CDN media origin
  const imgSrc = [
    "'self'",
    "data:",
    "blob:",
    GOOGLE_USER_CONTENT_IMG_ORIGIN,
    YOUTUBE_IMG_ORIGIN,
  ];
  if (validatedMediaOrigin && !imgSrc.includes(validatedMediaOrigin)) {
    imgSrc.push(validatedMediaOrigin);
  }
  if (isPreview && !imgSrc.includes(VERCEL_LIVE_ORIGIN)) {
    imgSrc.push(VERCEL_LIVE_ORIGIN);
  }

  // media-src: Self, blob URIs, and CDN media origin
  const mediaSrc = ["'self'", "blob:"];
  if (validatedMediaOrigin && !mediaSrc.includes(validatedMediaOrigin)) {
    mediaSrc.push(validatedMediaOrigin);
  }

  // font-src: Self-hosted fonts only
  const fontSrc = ["'self'"];

  // connect-src:
  // Firebase, Google APIs, Cloud Firestore, R2 upload, Media origin, Analytics origins.
  // NOTE: The Sentry tunnel route (/monitoring) is same-origin ('self'), so Sentry ingest domains are NOT needed.
  const connectSrc = [
    "'self'",
    FIREBASE_IDENTITY_TOOLKIT_ORIGIN,
    FIREBASE_SECURE_TOKEN_ORIGIN,
    GOOGLE_APIS_CONNECT_ORIGIN,
    FIRESTORE_CONNECT_ORIGIN,
  ];
  if (validatedR2Origin && !connectSrc.includes(validatedR2Origin)) {
    connectSrc.push(validatedR2Origin);
  }
  if (validatedMediaOrigin && !connectSrc.includes(validatedMediaOrigin)) {
    connectSrc.push(validatedMediaOrigin);
  }
  for (const origin of validatedAnalyticsOrigins) {
    if (!connectSrc.includes(origin)) {
      connectSrc.push(origin);
    }
  }
  if (isPreview && !connectSrc.includes(VERCEL_LIVE_ORIGIN)) {
    connectSrc.push(VERCEL_LIVE_ORIGIN);
  }

  // frame-src: Cloudflare Turnstile widget, Google Accounts, and Firebase Auth domain
  const frameSrc = [TURNSTILE_ORIGIN, GOOGLE_ACCOUNTS_FRAME_ORIGIN];
  if (validatedFirebaseAuthOrigin && !frameSrc.includes(validatedFirebaseAuthOrigin)) {
    frameSrc.push(validatedFirebaseAuthOrigin);
  }
  if (isPreview && !frameSrc.includes(VERCEL_LIVE_ORIGIN)) {
    frameSrc.push(VERCEL_LIVE_ORIGIN);
  }

  // worker-src: Self and blob: for Sentry Replay and generation web workers
  const workerSrc = ["'self'", "blob:"];

  // manifest-src: Web app manifest
  const manifestSrc = ["'self'"];

  // object-src: Disallow Flash, Java applets, and legacy plugin embeds entirely
  const objectSrc = ["'none'"];

  // base-uri: Prevent DOM injection of malicious <base href> tags
  const baseUri = ["'self'"];

  // form-action: Self and Stripe hosted checkout/billing endpoints
  const formAction = ["'self'", STRIPE_CHECKOUT_FORM_ORIGIN, STRIPE_BILLING_FORM_ORIGIN];

  // frame-ancestors: Primary anti-clickjacking control (disallow embedding in any frame)
  const frameAncestors = ["'none'"];

  // Helper to join unique directive values
  const formatDirective = (name: string, values: string[]): string => {
    const unique = Array.from(new Set(values));
    return `${name} ${unique.join(" ")}`;
  };

  const directives: string[] = [
    formatDirective("default-src", defaultSrc),
    formatDirective("script-src", scriptSrc),
    formatDirective("style-src", styleSrc),
    formatDirective("img-src", imgSrc),
    formatDirective("media-src", mediaSrc),
    formatDirective("font-src", fontSrc),
    formatDirective("connect-src", connectSrc),
    formatDirective("frame-src", frameSrc),
    formatDirective("worker-src", workerSrc),
    formatDirective("manifest-src", manifestSrc),
    formatDirective("object-src", objectSrc),
    formatDirective("base-uri", baseUri),
    formatDirective("form-action", formAction),
    formatDirective("frame-ancestors", frameAncestors),
  ];

  // upgrade-insecure-requests: Omit in development to allow local HTTP testing
  if (!isDev) {
    directives.push("upgrade-insecure-requests");
  }

  // Reporting endpoints
  directives.push(`report-uri ${CSP_REPORT_URI}`);
  directives.push(`report-to ${CSP_REPORT_ENDPOINT_NAME}`);

  return directives.join("; ");
}

// ── Complete Security Headers Builder ─────────────────────────

/**
 * Builds the complete set of baseline security headers + CSP header.
 * Suitable for next.config.ts headers() and middleware.
 */
export function buildHeaders(options: BuildHeadersOptions = {}): Record<string, string> {
  const env: AppEnvironment =
    options.env ||
    (process.env.NEXT_PUBLIC_APP_ENV as AppEnvironment) ||
    (process.env.APP_ENV as AppEnvironment) ||
    (process.env.NODE_ENV as AppEnvironment) ||
    "development";

  const mode = resolveCspMode(options.mode, env);
  const isDev = env === "development" || env === "test";

  const headers: Record<string, string> = {};

  // 1. Strict-Transport-Security (HSTS)
  // WHY WE START SMALL (max-age=86400 / 1 day):
  // Starting with a 1-day max-age prevents long-term domain pinning if there is an unexpected
  // SSL certificate or routing issue during initial rollout. After 5-7 days of verified clean
  // operation on staging and production, max-age will be increased to 15552000 (6 months) + preload.
  const includeSubdomains =
    options.includeSubdomains ?? process.env.HSTS_INCLUDE_SUBDOMAINS === "true";
  headers["Strict-Transport-Security"] = includeSubdomains
    ? "max-age=86400; includeSubDomains"
    : "max-age=86400";

  // 2. X-Content-Type-Options
  headers["X-Content-Type-Options"] = "nosniff";

  // 3. Referrer-Policy
  headers["Referrer-Policy"] = "strict-origin-when-cross-origin";

  // 4. X-Frame-Options (legacy defense in depth; CSP frame-ancestors 'none' is the primary control)
  headers["X-Frame-Options"] = "DENY";

  // 5. Permissions-Policy: Restrict all unused browser capabilities
  headers["Permissions-Policy"] =
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()";

  // 6. Cross-Origin-Opener-Policy (COOP)
  // CRITICAL: We use 'same-origin-allow-popups' so that Firebase Authentication Google Sign-In
  // popup windows can communicate authentication state back to the parent window via window.opener.
  // Using plain 'same-origin' breaks Google sign-in popups. COEP is intentionally omitted.
  headers["Cross-Origin-Opener-Policy"] = "same-origin-allow-popups";

  // 7. Cross-Origin-Resource-Policy (CORP)
  // Protects HTML and API responses. Media responses from the CDN origin remain unrestricted.
  if (options.isApiOrHtml !== false) {
    headers["Cross-Origin-Resource-Policy"] = "same-site";
  }

  // 8. X-DNS-Prefetch-Control
  headers["X-DNS-Prefetch-Control"] = "off";

  // 9. Reporting-Endpoints (W3C Reporting API spec)
  headers["Reporting-Endpoints"] = `${CSP_REPORT_ENDPOINT_NAME}="${CSP_REPORT_URI}"`;

  // 10. Content-Security-Policy / Content-Security-Policy-Report-Only
  if (mode !== "off") {
    const cspValue = buildCsp(options);
    if (mode === "report-only") {
      headers["Content-Security-Policy-Report-Only"] = cspValue;
    } else if (mode === "enforce") {
      headers["Content-Security-Policy"] = cspValue;
    }
  }

  // 11. Route-specific headers: Cache-Control & X-Robots-Tag
  const pathname = options.pathname;
  if (pathname) {
    const isSensitiveRoute =
      pathname.startsWith("/app") ||
      pathname.startsWith("/admin") ||
      pathname.startsWith("/auth") ||
      pathname.startsWith("/api");

    if (isSensitiveRoute) {
      // Sensitive application views and authenticated endpoints must never be stored in intermediate caches
      headers["Cache-Control"] = "no-store, no-cache, must-revalidate, proxy-revalidate";
      headers["X-Robots-Tag"] = "noindex, nofollow";
    }
  }

  return headers;
}
