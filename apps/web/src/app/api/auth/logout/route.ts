/**
 * DELETE /api/auth/logout
 *
 * Clears the session cookie and revokes the Firebase session on the server.
 * Revoking ensures the cookie cannot be reused even if captured.
 *
 * Success response: 200 { ok: true }
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getAdminAuth } from "@/lib/firebase/admin";
import { SESSION_COOKIE_NAME } from "@/lib/firebase/session";

export async function DELETE() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (sessionCookie) {
    // Attempt to revoke all sessions for this user.
    // Best-effort: if this fails we still clear the cookie.
    try {
      const auth = getAdminAuth();
      const decoded = await auth.verifySessionCookie(sessionCookie);
      await auth.revokeRefreshTokens(decoded.uid);
    } catch {
      // Cookie may be expired or already revoked — still clear it.
    }
  }

  // Clear the cookie by overwriting with an expired maxAge.
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
