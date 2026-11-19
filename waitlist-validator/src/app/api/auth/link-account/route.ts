import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { checkRateLimit, sanitizeInput, isValidEmail } from "@/lib/security";
import { logger } from "@sameface/logger";


/**
 * POST /api/auth/link-account
 * Resolves account-exists-with-different-credential conflicts by consolidating
 * providers (e.g. Password + Google) into a single unified creator profile.
 */
export async function POST(req: Request) {
  try {
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

    const rate = checkRateLimit(`link_acc_${ip}`, 10, 120000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many attempts. Please wait 2 minutes." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { email: rawEmail, providerToLink } = body;

    if (!rawEmail || !isValidEmail(rawEmail)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const email = sanitizeInput(rawEmail.toLowerCase().trim(), 120);
    const provider = providerToLink || "google.com";

    if (!adminAuth || !adminDb) {
      return NextResponse.json(
        { ok: false, error: "Authentication service unavailable." },
        { status: 503 }
      );
    }

    // 1. Fetch user by email
    const userRecord = await adminAuth.getUserByEmail(email).catch(() => null);
    if (!userRecord) {
      return NextResponse.json(
        { ok: false, error: "No account found with this email to link." },
        { status: 404 }
      );
    }

    const uid = userRecord.uid;
    const nowIso = new Date().toISOString();

    // 2. Fetch Firestore profile
    const userRef = adminDb.collection("users").doc(uid);
    const userDoc = await userRef.get();
    const current = userDoc.exists ? userDoc.data() || {} : {};

    const existingProviders = current.providers || userRecord.providerData.map((p) => p.providerId);
    const updatedProviders = Array.from(new Set([...existingProviders, provider]));

    const unifiedProfile = {
      ...current,
      uid,
      email,
      displayName: current.displayName || userRecord.displayName || email.split("@")[0],
      photoURL: current.photoURL || userRecord.photoURL || "",
      credits: typeof current.credits === "number" ? current.credits : 1000,
      plan: current.plan || "free",
      providers: updatedProviders,
      lastLoginAt: nowIso,
    };

    await userRef.set(unifiedProfile, { merge: true });

    // 3. Generate a custom token so the user can immediately log in with their unified account
    const customToken = await adminAuth.createCustomToken(uid, {
      role: "creator",
      providers: updatedProviders,
    });

    logger.info("auth.account_link.success", { userId: uid, provider, outcome: "success" });

    return NextResponse.json({
      ok: true,
      customToken,
      profile: unifiedProfile,
      message: `Account successfully linked with ${provider}. You can now sign in using both methods.`,
    });
  } catch (err: any) {
    logger.error("auth.account_link.conflict", { err, outcome: "failure" });
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to link accounts." },
      { status: 500 }
    );
  }
}
