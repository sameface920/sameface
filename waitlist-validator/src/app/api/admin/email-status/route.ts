import { NextResponse } from "next/server";
import { verifySessionToken } from "@/lib/security";
import {
  getSavedEmailConfig,
  saveEmailConfig,
  getOutbox,
  dispatchPendingOutbox,
  sendSubscriberWelcomeEmail,
  EmailConfig,
} from "@/lib/email";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!verifySessionToken(token)) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const savedCfg = getSavedEmailConfig();
    const smtpUser = process.env.SMTP_USER || savedCfg.smtpUser || "";
    const hasSmtpPass = !!(process.env.SMTP_PASS || savedCfg.smtpPass);
    const hasResend = !!(process.env.RESEND_API_KEY || savedCfg.resendApiKey);
    const hasBrevo = !!(process.env.BREVO_API_KEY || savedCfg.brevoApiKey);

    const isConfigured = hasSmtpPass || hasResend || hasBrevo;
    const activeProvider = hasSmtpPass ? "smtp" : hasResend ? "resend" : hasBrevo ? "brevo" : "none";

    const outbox = getOutbox();
    const pendingCount = outbox.filter(
      (x) => x.status === "pending_credentials" || x.status === "failed"
    ).length;
    const sentCount = outbox.filter((x) => x.status === "sent").length;

    return NextResponse.json({
      ok: true,
      isConfigured,
      activeProvider,
      smtpUser: smtpUser || "work@sameface.in",
      hasSmtpPass,
      hasResend,
      pendingCount,
      sentCount,
      outboxSample: outbox.slice(0, 10),
    });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");
    if (!verifySessionToken(token)) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action, config, testEmail } = body;

    // Action 1: Save credentials
    if (action === "save_config" && config) {
      const current = getSavedEmailConfig();
      const updated: EmailConfig = {
        ...current,
        smtpUser: config.smtpUser ?? current.smtpUser,
        smtpPass: config.smtpPass ?? current.smtpPass,
        smtpHost: config.smtpHost ?? current.smtpHost,
        smtpPort: config.smtpPort ? parseInt(config.smtpPort, 10) : current.smtpPort,
        resendApiKey: config.resendApiKey ?? current.resendApiKey,
      };
      saveEmailConfig(updated);
      return NextResponse.json({ ok: true, message: "Email configuration saved successfully." });
    }

    // Action 2: Dispatch pending outbox
    if (action === "dispatch_pending") {
      const result = await dispatchPendingOutbox();
      return NextResponse.json({ ok: true, sent: result.sent, failed: result.failed });
    }

    // Action 3: Send single live test email
    if (action === "send_test") {
      const target = testEmail || "work@sameface.in";
      const result = await sendSubscriberWelcomeEmail({
        email: target,
        passCode: "SF-TEST-001",
        discountCode: "FOUNDER50",
        creditsGranted: 1000,
        idea: "sameface",
        useCase: "Live Test Dispatch from Admin Portal",
      });

      return NextResponse.json({
        ok: result.success,
        provider: result.provider,
        error: result.error,
      });
    }

    return NextResponse.json({ ok: false, error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: err?.message }, { status: 500 });
  }
}
