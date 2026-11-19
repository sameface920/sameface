import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { checkRateLimit } from "@/lib/security";
import { logger } from "@sameface/logger";


export async function POST(req: Request) {
  try {
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

    const rate = checkRateLimit(`sync_google_${ip}`, 30, 60000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many authentication requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { idToken } = body;

    if (!idToken || typeof idToken !== "string") {
      return NextResponse.json(
        { ok: false, error: "Authentication ID token is required." },
        { status: 400 }
      );
    }

    if (!adminAuth || !adminDb) {
      return NextResponse.json(
        { ok: false, error: "Server authentication service unavailable." },
        { status: 503 }
      );
    }

    // ── Cryptographically verify Firebase ID token on the server ──
    const decoded = await adminAuth.verifyIdToken(idToken);
    const uid = decoded.uid;
    const email = (decoded.email || "").toLowerCase().trim();
    const displayName = decoded.name || (email ? email.split("@")[0] : "Creator");
    const photoURL = decoded.picture || "";
    const nowIso = new Date().toISOString();

    const userRef = adminDb.collection("users").doc(uid);
    const userDoc = await userRef.get();

    // ── Check if an existing profile under the same email exists in Firestore ──
    // This handles the user requirement: "google simup and normal type user which comes add in same"
    let unifiedProfile: any = null;

    if (userDoc.exists) {
      // Existing user document under this UID
      const current = userDoc.data() || {};
      const providers = Array.from(new Set([...(current.providers || []), "google.com"]));
      unifiedProfile = {
        ...current,
        uid,
        email,
        displayName: current.displayName || displayName,
        photoURL: photoURL || current.photoURL || "",
        credits: typeof current.credits === "number" ? current.credits : 1000,
        plan: current.plan || "free",
        providers,
        lastLoginAt: nowIso,
      };

      await userRef.set(unifiedProfile, { merge: true });
    } else {
      // Check if user previously signed up via email/password under same email
      const querySnap = await adminDb.collection("users").where("email", "==", email).limit(1).get();

      if (!querySnap.empty) {
        // Found matching email account — consolidate into the same record!
        const existingDoc = querySnap.docs[0]!;
        const existingData = existingDoc.data() || {};
        const mergedProviders = Array.from(new Set([...(existingData.providers || ["password"]), "google.com"]));

        unifiedProfile = {
          ...existingData,
          uid, // Associate with current UID
          email,
          displayName: existingData.displayName || displayName,
          photoURL: photoURL || existingData.photoURL || "",
          credits: typeof existingData.credits === "number" ? Math.max(existingData.credits, 1000) : 1000,
          plan: existingData.plan || "free",
          providers: mergedProviders,
          lastLoginAt: nowIso,
        };

        await userRef.set(unifiedProfile, { merge: true });
        logger.info("auth.account_link.success", { userId: uid, provider: "google.com", outcome: "success" });
      } else {
        // Brand new creator profile with 1,000 welcome credits
        unifiedProfile = {
          uid,
          email,
          displayName,
          photoURL,
          credits: 1000,
          plan: "free",
          providers: ["google.com"],
          role: "creator",
          createdAt: nowIso,
          lastLoginAt: nowIso,
          security: {
            emailVerified: decoded.email_verified || true,
            signupIp: ip,
            userAgent: req.headers.get("user-agent") || "unknown",
          },
        };

        await userRef.set(unifiedProfile);
        logger.info("auth.signup.success", { userId: uid, provider: "google.com", outcome: "success" });
      }
    }

    return NextResponse.json({
      ok: true,
      profile: unifiedProfile,
      message: "Authentication and creator profile synchronized successfully.",
    });
  } catch (err: any) {
    logger.error("auth.login.failed", { err, provider: "google.com", outcome: "failure" });
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to synchronize Google authentication session." },
      { status: 500 }
    );
  }
}
