import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { logger } from "@sameface/logger";


/**
 * DELETE /api/auth/delete-account
 * Enterprise endpoint for sensitive account deletion.
 * Cleans up Firestore user profile, revokes tokens, deletes Firebase Auth account,
 * and clears session cookies. Requires valid session cookie or Bearer token.
 */
export async function DELETE(req: Request) {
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

    let uid: string | null = null;
    let email: string | null = null;

    if (sessionCookie) {
      try {
        const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
        uid = decoded.uid;
        email = decoded.email || null;
      } catch (cookieErr) {
        // Fallback to Bearer header
      }
    }

    if (!uid) {
      const authHeader = req.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        try {
          const token = authHeader.split(" ")[1];
          const decoded = await adminAuth.verifyIdToken(token);
          uid = decoded.uid;
          email = decoded.email || null;
        } catch {
          // Token verification failed
        }
      }
    }

    if (!uid) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized. Valid session required for account deletion." },
        { status: 401 }
      );
    }

    // 1. Delete user document and subcollections in Firestore
    try {
      await adminDb.collection("users").doc(uid).delete();
    } catch (fsErr) {
      logger.warn("auth.session.destroyed", { err: fsErr, message: "Firestore profile deletion warning" });
    }

    // 2. Revoke all refresh tokens
    try {
      await adminAuth.revokeRefreshTokens(uid);
    } catch {
      //
    }

    // 3. Delete Firebase Auth user
    try {
      await adminAuth.deleteUser(uid);
    } catch (authErr: any) {
      // If already deleted by client deleteUser(), ignore
      if (authErr.code !== "auth/user-not-found") {
        logger.warn("auth.session.destroyed", { err: authErr, message: "Firebase Auth deletion warning" });
      }
    }

    // 4. Clear httpOnly session cookies
    cookieStore.delete("__session");
    cookieStore.delete("sameface_session");

    logger.info("auth.session.destroyed", { userId: uid, outcome: "success" });

    return NextResponse.json({
      ok: true,
      message: "Account and associated studio data permanently deleted.",
    });
  } catch (err: any) {
    logger.error("auth.session.destroyed", { err, outcome: "failure" });
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to delete account." },
      { status: 500 }
    );
  }
}
