/**
 * POST /api/auth/session
 *
 * Exchanges a short-lived Firebase ID token (sent from the client
 * immediately after sign-in) for a long-lived, HttpOnly session cookie,
 * then provisions the user on first login.
 *
 * Request body: { idToken: string }
 * Success response: 200 { ok: true, isNewUser: boolean }
 * Error responses: 400 | 401 | 429 | 500
 *
 * Rate limiting: 10 calls per minute per IP via in-process token-bucket.
 * This is a best-effort defence; a Redis-backed limiter should be used
 * in production at scale.
 */
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";

import { getAdminAuth } from "@/lib/firebase/admin";
import { SESSION_COOKIE_OPTIONS, SESSION_DURATION_MS } from "@/lib/firebase/session";
import { provisionOnFirstLogin, ProvisionError } from "@/server/auth/provision";
import { ipRateLimiter } from "@/server/auth/rate-limiter";

// ─── Input validation ─────────────────────────────────────────────────────────

const BodySchema = z.object({
  idToken: z.string().min(1, "idToken is required"),
});

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // 1. Rate limit
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!ipRateLimiter.allow(clientIp)) {
    return NextResponse.json(
      { ok: false, error: "RATE_LIMITED", message: "Too many requests" },
      { status: 429 }
    );
  }

  // 2. Parse + validate body
  let body: z.infer<typeof BodySchema>;
  try {
    const raw = await req.json();
    body = BodySchema.parse(raw);
  } catch {
    return NextResponse.json(
      { ok: false, error: "BAD_REQUEST", message: "idToken is required" },
      { status: 400 }
    );
  }

  const auth = getAdminAuth();

  // 3. Verify the ID token (checks signature, expiry, project)
  let decodedToken: Awaited<ReturnType<typeof auth.verifyIdToken>>;
  try {
    // checkRevoked: true ensures the token hasn't been revoked
    decodedToken = await auth.verifyIdToken(body.idToken, true);
  } catch (err: unknown) {
    const code = (err as { code?: string }).code ?? "";
    const isRevoked = code === "auth/id-token-revoked";
    return NextResponse.json(
      {
        ok: false,
        error: isRevoked ? "TOKEN_REVOKED" : "INVALID_TOKEN",
        message: isRevoked ? "Session revoked" : "Invalid or expired ID token",
      },
      { status: 401 }
    );
  }

  // 4. Create a Firebase session cookie (long-lived, HttpOnly)
  let sessionCookie: string;
  try {
    sessionCookie = await auth.createSessionCookie(body.idToken, {
      expiresIn: SESSION_DURATION_MS,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "INTERNAL", message: "Failed to create session" },
      { status: 500 }
    );
  }

  // 5. Provision user on first login (idempotent)
  let isNewUser = false;
  try {
    const result = await provisionOnFirstLogin({
      uid: decodedToken.uid,
      email: decodedToken.email ?? "",
      displayName: decodedToken.name ?? null,
      photoURL: decodedToken.picture ?? null,
      clientIp,
    });
    isNewUser = result.isNewUser;
  } catch (err) {
    if (err instanceof ProvisionError && err.code === "INVALID_INPUT") {
      return NextResponse.json(
        { ok: false, error: "BAD_REQUEST", message: err.message },
        { status: 400 }
      );
    }
    // Don't block login if provisioning fails — log and continue.
    console.error("[session] provision error:", err);
  }

  // 6. Set cookie and return
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_OPTIONS.name, sessionCookie, {
    httpOnly: SESSION_COOKIE_OPTIONS.httpOnly,
    secure: SESSION_COOKIE_OPTIONS.secure,
    sameSite: SESSION_COOKIE_OPTIONS.sameSite,
    path: SESSION_COOKIE_OPTIONS.path,
    maxAge: SESSION_COOKIE_OPTIONS.maxAge,
  });

  return NextResponse.json({ ok: true, isNewUser }, { status: 200 });
}
