import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";
import { checkRateLimit, sanitizeInput, isValidEmail } from "@/lib/security";
import { logger } from "@sameface/logger";


export async function POST(req: Request) {
  try {
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

    // Rate-limit check email requests (max 30 requests per minute)
    const rate = checkRateLimit(`check_email_${ip}`, 30, 60000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please wait a moment." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawEmail = body.email;

    if (!rawEmail || !isValidEmail(rawEmail)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const email = sanitizeInput(rawEmail.toLowerCase().trim(), 120);

    if (!adminAuth) {
      return NextResponse.json(
        { ok: false, error: "Server authentication service unavailable." },
        { status: 503 }
      );
    }

    try {
      const userRecord = await adminAuth.getUserByEmail(email);
      const providers = userRecord.providerData.map((p) => p.providerId);
      const hasGoogle = providers.includes("google.com");
      const hasPassword = providers.includes("password");

      let message = "An account with this email already exists. Please sign in instead.";
      if (hasGoogle && !hasPassword) {
        message = "This email is registered with Google Sign-In. Please sign in with Google or use another email.";
      }

      return NextResponse.json({
        ok: true,
        exists: true,
        hasGoogle,
        hasPassword,
        providers,
        message,
      });
    } catch (err: any) {
      if (err.code === "auth/user-not-found") {
        return NextResponse.json({
          ok: true,
          exists: false,
          hasGoogle: false,
          hasPassword: false,
          providers: [],
        });
      }
      throw err;
    }
  } catch (err: any) {
    logger.error("request.access.failed", { err, outcome: "failure" });
    return NextResponse.json(
      { ok: false, error: "Failed to verify email status." },
      { status: 500 }
    );
  }
}
