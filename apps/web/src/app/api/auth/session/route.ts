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
import {
  ensureUserProvisioned,
  ensureTrialGrant,
  ProvisionError,
  MAX_TOKEN_AGE_SECONDS,
} from "@/server/auth/provision";
import { ipRateLimiter } from "@/server/auth/rate-limiter";

export const runtime = "nodejs";

// ─── Input validation ─────────────────────────────────────────────────────────

const BodySchema = z.object({
  idToken: z.string().min(1, "idToken is required"),
  attribution: z
    .object({
      utmSource: z.string().max(100).optional(),
      utmMedium: z.string().max(100).optional(),
      utmCampaign: z.string().max(100).optional(),
      utmTerm: z.string().max(100).optional(),
      utmContent: z.string().max(100).optional(),
      referrer: z.string().max(500).optional(),
    })
    .optional(),
});

// ─── Route handler ────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  // 1. Rate limit (10 req/min per IP)
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const traceId =
    req.headers.get("x-trace-id") ||
    req.headers.get("x-request-id") ||
    undefined;

  if (!ipRateLimiter.allow(clientIp)) {
    return NextResponse.json(
      { ok: false, error: "RATE_LIMITED", message: "Too many requests" },
      {
        status: 429,
        headers: {
          "Retry-After": "60",
        },
      }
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

  // 4. Validate token staleness (> 5 minutes old)
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (
    decodedToken.auth_time &&
    nowSeconds - decodedToken.auth_time > MAX_TOKEN_AGE_SECONDS
  ) {
    return NextResponse.json(
      {
        ok: false,
        error: "STALE_TOKEN",
        message: "Authentication token is older than 5 minutes. Please sign in again.",
      },
      { status: 401 }
    );
  }

  // 5. Provision user BEFORE creating session cookie.
  // If provisioning fails, we MUST withhold the session cookie.
  let isNewUser = false;
  try {
    const result = await ensureUserProvisioned({
      uid: decodedToken.uid,
      email: decodedToken.email ?? "",
      emailVerified: Boolean(decodedToken.email_verified),
      authTime: decodedToken.auth_time,
      signInProvider: decodedToken.firebase?.sign_in_provider,
      displayName: decodedToken.name ?? null,
      photoURL: decodedToken.picture ?? null,
      clientIp,
      attribution: body.attribution,
      traceId,
    });
    isNewUser = result.created;

    // If existing user verified their email on this login, ensure trial credit is granted
    if (!result.created && decodedToken.email_verified) {
      await ensureTrialGrant(decodedToken.uid).catch((err) => {
        console.warn("[session] ensureTrialGrant failed (non-blocking):", err);
      });
    }
  } catch (err: unknown) {
    if (err instanceof ProvisionError) {
      if (err.code === "ACCOUNT_DELETED") {
        return NextResponse.json(
          { ok: false, error: "ACCOUNT_DELETED", message: err.message },
          { status: 403 }
        );
      }
      if (err.code === "INVALID_INPUT") {
        return NextResponse.json(
          { ok: false, error: "INVALID_INPUT", message: err.message },
          { status: 422 }
        );
      }
      if (err.code === "STALE_TOKEN") {
        return NextResponse.json(
          { ok: false, error: "STALE_TOKEN", message: err.message },
          { status: 401 }
        );
      }
      return NextResponse.json(
        {
          ok: false,
          error: "PROVISIONING_FAILED",
          message: err.message,
          retryable: err.retryable,
        },
        { status: err.status || 503 }
      );
    }

    console.error("[session] unexpected provision error:", err);
    return NextResponse.json(
      {
        ok: false,
        error: "PROVISIONING_FAILED",
        message: "Failed to provision user",
        retryable: true,
      },
      { status: 503 }
    );
  }

  // 6. Create a Firebase session cookie (long-lived, HttpOnly) ONLY after successful provisioning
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

  // 7. Set cookie and return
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
