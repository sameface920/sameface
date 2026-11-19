import { NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { checkRateLimit, sanitizeInput, isValidEmail } from "@/lib/security";
import { logger } from "@sameface/logger";


export async function POST(req: Request) {
  try {
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "unknown";

    // Rate-limit account registration (Max 10 attempts per 5 minutes per IP)
    const rate = checkRateLimit(`signup_${ip}`, 10, 300000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many sign-up attempts. Please wait 5 minutes." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { email: rawEmail, password, name: rawName } = body;

    // Validate inputs
    if (!rawEmail || !isValidEmail(rawEmail)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { ok: false, error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const email = sanitizeInput(rawEmail.toLowerCase().trim(), 120);
    const name = sanitizeInput(rawName || email.split("@")[0], 80);

    if (!adminAuth || !adminDb) {
      return NextResponse.json(
        { ok: false, error: "Server authentication service unavailable." },
        { status: 503 }
      );
    }

    // ── Check if email is already registered ──
    try {
      const existingUser = await adminAuth.getUserByEmail(email);
      const providers = existingUser.providerData.map((p) => p.providerId);

      // Condition 1: User signed up via Google first
      if (providers.includes("google.com") && !providers.includes("password")) {
        return NextResponse.json(
          {
            ok: false,
            code: "GOOGLE_ACCOUNT_EXISTS",
            error: "This email is registered with Google Sign-In. Please sign in with Google or use another email.",
            provider: "google.com",
          },
          { status: 409 }
        );
      }

      // Condition 2: User already has password account
      return NextResponse.json(
        {
          ok: false,
          code: "EMAIL_ALREADY_EXISTS",
          error: "An account with this email already exists. Please sign in instead.",
          provider: "password",
        },
        { status: 409 }
      );
    } catch (err: any) {
      // User does not exist, proceed with creation
      if (err.code !== "auth/user-not-found") {
        logger.error("auth.signup.failed", { err, outcome: "failure" });
        return NextResponse.json(
          { ok: false, error: "Failed to verify account availability." },
          { status: 500 }
        );
      }
    }

    // ── Create user in Firebase Authentication ──
    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: name,
      emailVerified: false,
    });

    // ── Provision unified creator profile in Firestore ──
    const nowIso = new Date().toISOString();
    const userProfile = {
      uid: userRecord.uid,
      email,
      displayName: name,
      photoURL: "",
      credits: 1000,
      plan: "free",
      providers: ["password"],
      role: "creator",
      createdAt: nowIso,
      lastLoginAt: nowIso,
      security: {
        emailVerified: false,
        signupIp: ip,
        userAgent,
      },
    };

    try {
      await adminDb.collection("users").doc(userRecord.uid).set(userProfile);
    } catch (dbErr) {
      logger.warn("system.startup.success", { err: dbErr, message: "Firestore Profile Creation Warning" });
    }

    // ── Generate Custom Auth Token for instant client session sign-in ──
    const customToken = await adminAuth.createCustomToken(userRecord.uid, {
      role: "creator",
      credits: 1000,
    });

    logger.info("auth.signup.success", { userId: userRecord.uid, costUnits: 1000, outcome: "success" });

    return NextResponse.json({
      ok: true,
      uid: userRecord.uid,
      customToken,
      profile: userProfile,
      message: "Account created successfully with 1,000 complimentary credits!",
    });
  } catch (err: any) {
    logger.fatal("auth.signup.failed", { err, outcome: "failure" });
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to create account. Please try again." },
      { status: 500 }
    );
  }
}
