import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { buildHeaders, generateNonce } from "@/lib/security/csp";

// ─────────────────────────────────────────────────────────────
// ENTERPRISE ROUTE PROTECTION, DISTRIBUTED TRACING & CSP MIDDLEWARE
// 1. Manages W3C traceparent and returns x-trace-id header on every response.
// 2. Generates per-request nonce (x-nonce) for dynamic routes (/app/*, /auth/*, etc.)
//    while preserving edge cacheability / ISR for marketing pages.
// 3. Attaches baseline security headers (HSTS, COOP, CORP, X-Frame-Options, etc.).
// 4. Protects /app/* and /dashboard/* using secure httpOnly session cookies.
// 5. Implements safe next redirect with open-redirect prevention (CWE-601).
// ─────────────────────────────────────────────────────────────

/**
 * Universal Edge-compatible W3C trace resolver.
 * Parses incoming traceparent / x-trace-id or generates new 128-bit trace ID.
 */
function resolveEdgeTrace(incoming?: string | null): { traceId: string; traceparent: string } {
  if (incoming) {
    const trimmed = incoming.trim();
    if (/^[0-9a-fA-F]{32}$/.test(trimmed)) {
      const traceId = trimmed.toLowerCase();
      const spanId = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
      return { traceId, traceparent: `00-${traceId}-${spanId}-01` };
    }
    const match = trimmed.match(/^00-([0-9a-fA-F]{32})-([0-9a-fA-F]{16})-([0-9a-fA-F]{2})$/);
    if (match && match[1] !== "00000000000000000000000000000000") {
      return { traceId: match[1].toLowerCase(), traceparent: trimmed };
    }
  }
  const traceId = crypto.randomUUID().replace(/-/g, "");
  const spanId = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  return { traceId, traceparent: `00-${traceId}-${spanId}-01` };
}

/**
 * Validates and sanitizes a return target to prevent open-redirect vulnerabilities.
 * Strictly allows relative paths starting with a single '/' and rejects external protocols or protocol-relative paths.
 */
function getSafeRedirectUrl(target: string | null, fallback = "/dashboard"): string {
  if (!target || typeof target !== "string") return fallback;
  const trimmed = target.trim();

  // Reject protocol-relative URLs (//evil.com), backslashes, or URI schemes with colons
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.includes(":")
  ) {
    return fallback;
  }

  return trimmed;
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // 1. Trace Context: Parse incoming traceparent / x-trace-id or generate new
  const incomingTrace =
    request.headers.get("traceparent") || request.headers.get("x-trace-id");
  const trace = resolveEdgeTrace(incomingTrace);

  // Propagate trace headers to downstream server components and route handlers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-trace-id", trace.traceId);
  requestHeaders.set("traceparent", trace.traceparent);

  // 2. Nonce and CSP Decision:
  // - Dynamic routes (/app/*, /admin/*, /auth/*, /login, /signup, /forgot-password, /api/*)
  //   generate a per-request cryptographically random nonce and set x-nonce on request.
  // - Static / ISR marketing routes (/, /pricing, /blog, etc.) use the static policy
  //   without a per-request nonce so that edge caching and instant TTFB are preserved.
  const isServerWebhook = pathname.startsWith("/api/webhooks");
  const isDynamicRoute =
    pathname === "/app" ||
    pathname.startsWith("/app/") ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/auth" ||
    pathname.startsWith("/auth/") ||
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/api/");

  let nonce: string | undefined;
  if (isDynamicRoute && !isServerWebhook) {
    nonce = generateNonce();
    requestHeaders.set("x-nonce", nonce);
  }

  const securityHeaders = isServerWebhook
    ? {}
    : buildHeaders({ nonce, pathname });

  if (nonce) {
    const cspValue =
      securityHeaders["Content-Security-Policy-Report-Only"] ||
      securityHeaders["Content-Security-Policy"];
    if (cspValue) {
      requestHeaders.set("content-security-policy", cspValue);
      requestHeaders.set("content-security-policy-report-only", cspValue);
    }
  }

  // Helper to ensure response always carries trace and baseline security headers
  const attachHeaders = (res: NextResponse) => {
    res.headers.set("x-trace-id", trace.traceId);
    res.headers.set("traceparent", trace.traceparent);

    for (const [key, value] of Object.entries(securityHeaders)) {
      res.headers.set(key, value);
    }
    return res;
  };

  // Retrieve httpOnly session cookies established by /api/auth/session
  const sessionCookie =
    request.cookies.get("__session")?.value ||
    request.cookies.get("sameface_session")?.value;

  const isAuthenticated = Boolean(sessionCookie && sessionCookie.length > 20);

  // ── Protected Routes: /app/*, /app, /dashboard/*, /dashboard ──
  const isProtectedRoute =
    pathname === "/app" ||
    pathname.startsWith("/app/") ||
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/");

  if (isProtectedRoute) {
    if (!isAuthenticated) {
      // Safe next redirect: preserve requested path & query parameters
      const fullPath = `${pathname}${search}`;
      const safeReturnParam = encodeURIComponent(fullPath);
      const loginUrl = new URL(`/login?redirect=${safeReturnParam}`, request.url);
      return attachHeaders(NextResponse.redirect(loginUrl));
    }
    return attachHeaders(NextResponse.next({ request: { headers: requestHeaders } }));
  }

  // ── Auth Routes: /login, /signup ──
  // If user is already authenticated with session cookie, automatically redirect to dashboard or safe return target
  const isAuthRoute = pathname === "/login" || pathname === "/signup";
  if (isAuthRoute && isAuthenticated) {
    const redirectParam = request.nextUrl.searchParams.get("redirect");
    const safeTarget = getSafeRedirectUrl(redirectParam, "/dashboard");
    return attachHeaders(NextResponse.redirect(new URL(safeTarget, request.url)));
  }

  return attachHeaders(NextResponse.next({ request: { headers: requestHeaders } }));
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
