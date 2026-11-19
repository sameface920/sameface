import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { logger } from "@sameface/logger";


// Session cookie expiration: 5 days in milliseconds
const SESSION_EXPIRY_MS = 5 * 24 * 60 * 60 * 1000;
const SESSION_EXPIRY_SEC = 5 * 24 * 60 * 60;

/**
 * POST /api/auth/session
 * Exchanges a client Firebase ID token for an enterprise httpOnly session cookie.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const idToken = body.idToken;

    if (!idToken || typeof idToken !== "string") {
      return NextResponse.json(
        { ok: false, error: "Missing or invalid idToken in request body." },
        { status: 400 }
      );
    }

    if (!adminAuth || !adminDb) {
      return NextResponse.json(
        { ok: false, error: "Authentication service unavailable." },
        { status: 503 }
      );
    }

    // Create Firebase session cookie from verified ID token
    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_EXPIRY_MS,
    });

    // Verify session cookie to extract user identity
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);

    // Fetch up-to-date user profile from Firestore
    const userDoc = await adminDb.collection("users").doc(decoded.uid).get();
    const profile = userDoc.exists ? userDoc.data() : null;

    // Set secure httpOnly cookie
    const isProduction = process.env.NODE_ENV === "production";
    const cookieStore = await cookies();

    const cookieOptions = {
      maxAge: SESSION_EXPIRY_SEC,
      httpOnly: true,
      secure: isProduction,
      sameSite: "lax" as const,
      path: "/",
    };

    // Set standard __session cookie (supported by Firebase Hosting / Next.js)
    cookieStore.set("__session", sessionCookie, cookieOptions);
    // Also set branded session cookie for standard server-side lookups
    cookieStore.set("sameface_session", sessionCookie, cookieOptions);

    return NextResponse.json({
      ok: true,
      message: "Session cookie established successfully.",
      user: {
        uid: decoded.uid,
        email: decoded.email,
        emailVerified: decoded.email_verified,
      },
      profile,
    });
  } catch (err: any) {
    logger.error("auth.session.created", { err, outcome: "failure" });
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to create secure session cookie." },
      { status: 401 }
    );
  }
}

/**
 * GET /api/auth/session
 * Verifies the current httpOnly session cookie or Bearer token and returns user profile.
 */
export async function GET(req: Request) {
  try {
    if (!adminAuth || !adminDb) {
      return NextResponse.json(
        { ok: false, error: "Authentication service unavailable." },
        { status: 503 }
      );
    }

    const cookieStore = await cookies();
    const sessionCookie =
      cookieStore.get("__session")?.value || cookieStore.get("sameface_session")?.value;

    let decoded: any = null;

    if (sessionCookie) {
      // Verify secure session cookie
      decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    } else {
      // Fallback: Check Authorization Bearer header
      const authHeader = req.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        decoded = await adminAuth.verifyIdToken(token);
      }
    }

    if (!decoded) {
      return NextResponse.json(
        { ok: false, authenticated: false, error: "No active session found." },
        { status: 401 }
      );
    }

    const userDoc = await adminDb.collection("users").doc(decoded.uid).get();

    return NextResponse.json({
      ok: true,
      authenticated: true,
      user: {
        uid: decoded.uid,
        email: decoded.email,
        emailVerified: decoded.email_verified,
      },
      profile: userDoc.exists ? userDoc.data() : null,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, authenticated: false, error: "Session invalid or expired." },
      { status: 401 }
    );
  }
}

/**
 * DELETE /api/auth/session
 * Clears the httpOnly session cookie and revokes tokens upon logout.
 */
export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const sessionCookie =
      cookieStore.get("__session")?.value || cookieStore.get("sameface_session")?.value;

    if (sessionCookie && adminAuth) {
      try {
        const decoded = await adminAuth.verifySessionCookie(sessionCookie);
        await adminAuth.revokeRefreshTokens(decoded.sub);
      } catch {
        // Ignore token revocation errors if cookie is already expired
      }
    }

    // Clear cookies
    cookieStore.delete("__session");
    cookieStore.delete("sameface_session");

    return NextResponse.json({
      ok: true,
      message: "Session cookie cleared and user signed out.",
    });
  } catch (err: any) {
    logger.error("auth.session.destroyed", { err, outcome: "failure" });
    return NextResponse.json(
      { ok: false, error: "Failed to clear session." },
      { status: 500 }
    );
  }
}
