/**
 * Next.js Edge Proxy — session verification.
 *
 * Runs on every request BEFORE it hits any route.
 * Verifies the session cookie and redirects unauthenticated users
 * away from protected routes.
 *
 * Protected paths: /dashboard/**, /workspace/**, /api/protected/**
 * Public paths: /, /login, /signup, /api/auth/**, assets
 */
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/firebase/session";

/** Routes that require an authenticated session. */
const PROTECTED_PREFIXES = ["/dashboard", "/workspace", "/api/protected"];

/** Routes that should redirect authenticated users away (e.g., login). */
const AUTH_ONLY_PREFIXES = ["/login", "/signup"];

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip proxy for Next.js internals and static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(ico|png|svg|jpg|jpeg|webp|css|js|woff2?)$/)
  ) {
    return NextResponse.next();
  }

  const sessionCookie = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = Boolean(sessionCookie);
  // Note: full cryptographic verification of the session cookie happens
  // in the Route Handlers / Server Actions that need authorised data,
  // using getAdminAuth().verifySessionCookie(). Proxy only checks
  // presence to avoid adding firebase-admin to the edge bundle.

  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthOnly = AUTH_ONLY_PREFIXES.some((p) => pathname.startsWith(p));

  if (isProtected && !isAuthenticated) {
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthOnly && isAuthenticated) {
    const dashboardUrl = req.nextUrl.clone();
    dashboardUrl.pathname = "/dashboard";
    dashboardUrl.searchParams.delete("next");
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - _next/static  (static files)
     * - _next/image   (image optimisation)
     * - favicon.ico
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
