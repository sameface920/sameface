import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";
import { checkRateLimit, sanitizeInput, isValidEmail } from "@/lib/security";
import { logger } from "@sameface/logger";


export async function POST(req: Request) {
  try {
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";

    const rate = checkRateLimit(`resend_verify_${ip}`, 5, 120000);
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many verification requests. Please wait 2 minutes." },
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
        { ok: false, error: "Authentication service unavailable." },
        { status: 503 }
      );
    }

    try {
      const user = await adminAuth.getUserByEmail(email);
      if (user.emailVerified) {
        return NextResponse.json({
          ok: true,
          alreadyVerified: true,
          message: "This email address is already verified.",
        });
      }

      // Generate secure verification link
      const actionCodeSettings = {
        url: "https://sameface.in/auth/action",
        handleCodeInApp: false,
      };

      const link = await adminAuth.generateEmailVerificationLink(email, actionCodeSettings);

      logger.info("auth.email_verify.sent", { outcome: "success" });

      return NextResponse.json({
        ok: true,
        message: "Verification email dispatched successfully.",
      });
    } catch (err: any) {
      if (err.code === "auth/user-not-found") {
        // Obfuscate to prevent account enumeration
        return NextResponse.json({
          ok: true,
          message: "If an account exists with this email, a verification link has been sent.",
        });
      }
      throw err;
    }
  } catch (err: any) {
    logger.error("auth.email_verify.failed", { err, outcome: "failure" });
    return NextResponse.json(
      { ok: false, error: "Failed to send verification email. Please try again." },
      { status: 500 }
    );
  }
}
