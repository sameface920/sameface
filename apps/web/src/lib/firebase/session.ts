/**
 * Session cookie constants — single source of truth used by the
 * session-create route, the logout route, and middleware.
 */

/** HTTP-only cookie name that carries the Firebase session cookie. */
export const SESSION_COOKIE_NAME = "__sf_session";

/** Session lifetime: 5 days (Firebase Admin max is 14 days). */
export const SESSION_DURATION_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

/** Cookie options shared by both set and clear operations. */
export const SESSION_COOKIE_OPTIONS = {
  name: SESSION_COOKIE_NAME,
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_DURATION_MS / 1000, // seconds for Set-Cookie header
};
