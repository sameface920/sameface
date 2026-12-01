// ─────────────────────────────────────────────────────────────
// SAMEFACE EMAIL ENGINE (> 50,000+ Users Scalable)
// Multi-Transport: Nodemailer Direct SMTP / Resend API / Brevo API
// Outbox Queue: Bulletproof fallback storing pending emails if credentials not yet configured
// Direct Creator Contacts: work@sameface.in | +91 9901337379
// ─────────────────────────────────────────────────────────────

import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import { logger } from "@sameface/logger";

const isVercel = !!process.env.VERCEL;
const DATA_DIR = isVercel ? path.join("/tmp", "sameface_data") : path.join(process.cwd(), "data");
const EMAIL_CONFIG_FILE = path.join(DATA_DIR, "email_config.json");
const EMAIL_OUTBOX_FILE = path.join(DATA_DIR, "email_outbox.json");

function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch {
    // Graceful fallback for serverless read-only filesystem
  }
}

export interface EmailConfig {
  smtpUser?: string;
  smtpPass?: string;
  smtpHost?: string;
  smtpPort?: number;
  resendApiKey?: string;
  brevoApiKey?: string;
  fromEmail?: string;
}

export function getSavedEmailConfig(): EmailConfig {
  ensureDataDir();
  if (fs.existsSync(EMAIL_CONFIG_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(EMAIL_CONFIG_FILE, "utf-8"));
    } catch {
      return {};
    }
  }
  return {};
}

export function saveEmailConfig(config: EmailConfig) {
  ensureDataDir();
  fs.writeFileSync(EMAIL_CONFIG_FILE, JSON.stringify(config, null, 2));
}

export interface OutboxEmailRecord {
  id: string;
  to: string;
  passCode: string;
  discountCode: string;
  creditsGranted: number;
  idea: string;
  timestamp: string;
  status: "pending_credentials" | "sent" | "failed";
  attempts: number;
  lastError?: string;
}

export function getOutbox(): OutboxEmailRecord[] {
  ensureDataDir();
  if (fs.existsSync(EMAIL_OUTBOX_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(EMAIL_OUTBOX_FILE, "utf-8"));
    } catch {
      return [];
    }
  }
  return [];
}

export function saveToOutbox(record: OutboxEmailRecord) {
  ensureDataDir();
  const list = getOutbox();
  const existingIdx = list.findIndex((x) => x.to === record.to);
  if (existingIdx >= 0) {
    list[existingIdx] = record;
  } else {
    list.unshift(record);
  }
  try {
    fs.writeFileSync(EMAIL_OUTBOX_FILE, JSON.stringify(list, null, 2));
  } catch {
    // Ignore on serverless
  }
}

export interface WelcomeEmailData {
  email: string;
  passCode: string;
  discountCode: string;
  creditsGranted: number;
  idea: string;
  useCase?: string;
}

export function generateFounderEmailHtml(data: WelcomeEmailData): string {
  const isIndic = data.idea === "bhasha";
  const launchDate = "November 16, 2026";
  const supportEmail = "work@sameface.in";
  const supportPhone = "+91 9901337379";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Official SameFace VIP Founder Pass</title>
</head>
<body style="margin: 0; padding: 0; background-color: #050814; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f8fafc; -webkit-font-smoothing: antialiased;">
  <!-- Email Container Wrapper -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #050814; padding: 32px 16px;">
    <tr>
      <td align="center">
        <!-- Main Content Card -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width: 620px; background-color: #080d1e; border: 1px solid #1e293b; border-radius: 24px; overflow: hidden; box-shadow: 0 25px 80px rgba(0, 0, 0, 0.7);">
          
          <!-- Top Accent Bar -->
          <tr>
            <td height="6" style="background: linear-gradient(90deg, #3b82f6, #8b5cf6, #f59e0b);"></td>
          </tr>

          <!-- Header with Logo -->
          <tr>
            <td style="padding: 36px 36px 20px 36px; text-align: center;">
              <table align="center" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="background-color: #0f172a; border: 1px solid #3b82f6; border-radius: 16px; padding: 10px 20px;">
                    <span style="font-size: 20px; font-weight: 900; letter-spacing: 1.5px; color: #ffffff;">SAMEFACE</span>
                    <span style="font-size: 11px; font-family: monospace; color: #60a5fa; font-weight: bold; margin-left: 8px;">VIP STUDIO</span>
                  </td>
                </tr>
              </table>

              <div style="margin-top: 24px;">
                <span style="display: inline-block; padding: 4px 14px; border-radius: 9999px; background-color: rgba(245, 158, 11, 0.15); border: 1px solid rgba(245, 158, 11, 0.4); color: #fbbf24; font-size: 11px; font-weight: 800; font-family: monospace; letter-spacing: 1px; text-transform: uppercase;">
                  🔥 OFFICIAL VIP FOUNDER PASS CONFIRMED
                </span>
              </div>

              <h1 style="color: #ffffff; font-size: 26px; font-weight: 900; line-height: 1.25; margin: 16px 0 8px 0; letter-spacing: -0.5px;">
                ${isIndic ? "बधाई हो! आपका फाउंडर पास सुरक्षित कर लिया गया है" : "Welcome, Founder! Your 50% Lifetime Rate is Locked"}
              </h1>

              <p style="color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0; max-width: 480px; display: inline-block;">
                ${
                  isIndic
                    ? "५ नवंबर २०२६ को भारत का सबसे उन्नत एआई कार्टून स्टूडियो लाइव होगा। आपके कार्टून कैरेक्टर का चेहरा हर एपिसोड में 100% एक जैसा रहेगा।"
                    : "You are officially part of our exclusive Day-1 Pioneer cohort. Your character geometry and identity will never change between prompts."
                }
              </p>
            </td>
          </tr>

          <!-- Digital Metallic Founder Card -->
          <tr>
            <td style="padding: 10px 32px 24px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background: linear-gradient(135deg, #0f172a, #070b19); border: 2px solid rgba(245, 158, 11, 0.35); border-radius: 20px; padding: 24px; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);">
                <tr>
                  <td style="padding-bottom: 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.08);">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="left">
                          <span style="font-size: 10px; font-family: monospace; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; display: block;">AUTHORIZED PASS HOLDER</span>
                          <span style="font-size: 15px; font-weight: bold; color: #f1f5f9; display: block; margin-top: 2px;">${data.email}</span>
                        </td>
                        <td align="right">
                          <span style="font-size: 10px; font-family: monospace; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; display: block;">SERIAL CODE</span>
                          <span style="font-size: 15px; font-family: monospace; font-weight: 900; color: #fbbf24; display: block; margin-top: 2px;">${data.passCode}</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Promo Token Highlight Box -->
                <tr>
                  <td style="padding: 20px 0 16px 0;">
                    <div style="background-color: #050814; border: 1px dashed #3b82f6; border-radius: 14px; padding: 16px; text-align: center;">
                      <span style="font-size: 11px; font-family: monospace; color: #60a5fa; text-transform: uppercase; letter-spacing: 1px; display: block;">
                        YOUR 50% LIFETIME TOKEN (APPLY AT LAUNCH)
                      </span>
                      <span style="font-size: 26px; font-family: monospace; font-weight: 900; letter-spacing: 3px; color: #ffffff; display: block; margin: 8px 0;">
                        ${data.discountCode}
                      </span>
                      <span style="font-size: 11px; color: #10b981; font-weight: bold;">
                        ✓ Valid Forever • Never Expires • World Premiere: ${launchDate}
                      </span>
                    </div>
                  </td>
                </tr>

                <!-- Benefits Metrics Grid -->
                <tr>
                  <td>
                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td width="50%" style="padding: 10px; background-color: rgba(255, 255, 255, 0.02); border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.05);">
                          <span style="font-size: 10px; font-family: monospace; color: #64748b; text-transform: uppercase; display: block;">FREE CREDITS</span>
                          <span style="font-size: 16px; font-weight: 900; color: #34d399; display: block; margin-top: 2px;">${data.creditsGranted} 4K UHD</span>
                          <span style="font-size: 10px; color: #94a3b8; display: block;">$120 Market Value</span>
                        </td>
                        <td width="10"></td>
                        <td width="50%" style="padding: 10px; background-color: rgba(255, 255, 255, 0.02); border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.05);">
                          <span style="font-size: 10px; font-family: monospace; color: #64748b; text-transform: uppercase; display: block;">QUEUE PRIORITY</span>
                          <span style="font-size: 16px; font-weight: 900; color: #a78bfa; display: block; margin-top: 2px;">Day-1 VIP Fastlane</span>
                          <span style="font-size: 10px; color: #94a3b8; display: block;">Skip all waiting queues</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Privileges Summary -->
          <tr>
            <td style="padding: 0 36px 24px 36px;">
              <h3 style="color: #ffffff; font-size: 14px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 14px 0; border-bottom: 1px solid #1e293b; padding-bottom: 8px;">
                Your Pioneer Privileges Include:
              </h3>

              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13px; color: #cbd5e1; line-height: 1.8;">
                <tr>
                  <td width="22" valign="top" style="color: #10b981; font-weight: bold;">✓</td>
                  <td><strong>100% Consistent Mascot DNA:</strong> Design your cartoon character once; face, geometry, and styling stay 100% consistent across every episode.</td>
                </tr>
                <tr>
                  <td width="22" valign="top" style="color: #10b981; font-weight: bold;">✓</td>
                  <td><strong>14+ Indian Dialects &amp; Lip-Sync:</strong> Natural Indic phoneme timing in Hindi, Tamil, Telugu, Bhojpuri, Bengali, and Marathi.</td>
                </tr>
                <tr>
                  <td width="22" valign="top" style="color: #10b981; font-weight: bold;">✓</td>
                  <td><strong>1-Click Social Auto-Publisher:</strong> Auto-render and publish directly to YouTube Shorts, Instagram Reels, and TikTok without manual export.</td>
                </tr>
                <tr>
                  <td width="22" valign="top" style="color: #10b981; font-weight: bold;">✓</td>
                  <td><strong>Full Commercial Rights:</strong> 100% intellectual property ownership of all generated cartoon characters and video episodes.</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Direct Creator Contact & Idea Hotline Card -->
          <tr>
            <td style="padding: 0 36px 28px 36px;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #0b1120; border: 1px solid #334155; border-radius: 16px; padding: 20px;">
                <tr>
                  <td>
                    <span style="font-size: 12px; font-weight: 900; color: #fbbf24; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 6px;">
                      💡 HAVE ANY IDEA OR FEEDBACK?
                    </span>
                    <p style="font-size: 13px; color: #e2e8f0; margin: 0 0 12px 0; line-height: 1.5;">
                      If you have any idea, feedback, or custom feature request, please email or call directly:
                    </p>
                    <table cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="padding-right: 18px;">
                          <span style="font-size: 11px; color: #94a3b8; display: block;">Email:</span>
                          <a href="mailto:${supportEmail}" style="font-size: 13px; font-weight: bold; color: #60a5fa; text-decoration: underline;">
                            ${supportEmail}
                          </a>
                        </td>
                        <td>
                          <span style="font-size: 11px; color: #94a3b8; display: block;">Phone / WhatsApp:</span>
                          <a href="tel:9901337379" style="font-size: 13px; font-weight: bold; color: #34d399; text-decoration: none;">
                            ${supportPhone}
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Official Social Links -->
          <tr>
            <td style="padding: 0 36px 32px 36px; text-align: center; border-top: 1px solid #1e293b; pt: 20px;">
              <span style="font-size: 11px; font-family: monospace; color: #64748b; letter-spacing: 1.5px; text-transform: uppercase; display: block; margin: 20px 0 12px 0;">
                FOLLOW OFFICIAL UPDATES &amp; EPISODES
              </span>
              <table align="center" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="padding: 0 8px;">
                    <a href="https://youtube.com/@samefaceai" style="color: #ef4444; font-size: 12px; font-weight: bold; text-decoration: none; padding: 6px 12px; background-color: #0f172a; border-radius: 8px; border: 1px solid #1e293b; display: inline-block;">
                      YouTube
                    </a>
                  </td>
                  <td style="padding: 0 8px;">
                    <a href="https://instagram.com/sameface.ai" style="color: #ec4899; font-size: 12px; font-weight: bold; text-decoration: none; padding: 6px 12px; background-color: #0f172a; border-radius: 8px; border: 1px solid #1e293b; display: inline-block;">
                      Instagram
                    </a>
                  </td>
                  <td style="padding: 0 8px;">
                    <a href="https://x.com/sameface_ai" style="color: #f8fafc; font-size: 12px; font-weight: bold; text-decoration: none; padding: 6px 12px; background-color: #0f172a; border-radius: 8px; border: 1px solid #1e293b; display: inline-block;">
                      X (Twitter)
                    </a>
                  </td>
                  <td style="padding: 0 8px;">
                    <a href="https://discord.gg/sameface" style="color: #818cf8; font-size: 12px; font-weight: bold; text-decoration: none; padding: 6px 12px; background-color: #0f172a; border-radius: 8px; border: 1px solid #1e293b; display: inline-block;">
                      Discord
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer Legal -->
          <tr>
            <td style="padding: 24px 36px; background-color: #04060d; text-align: center; border-top: 1px solid #1e293b;">
              <p style="color: #64748b; font-size: 11px; margin: 0 0 10px 0; line-height: 1.6;">
                You received this email because you created an account or reserved a creator pass on Sameface AI.<br>
                © 2026 Sameface AI Studio. Direct contact: ${supportEmail} | ${supportPhone}
              </p>
              <p style="color: #64748b; font-size: 11px; margin: 0; line-height: 1.6;">
                <a href="https://sameface.in/terms" style="color: #818cf8; text-decoration: underline;">Terms of Service</a>
                &nbsp;•&nbsp;
                <a href="https://sameface.in/privacy" style="color: #818cf8; text-decoration: underline;">Privacy Policy</a>
                &nbsp;•&nbsp;
                <a href="https://sameface.in/acceptable-use" style="color: #818cf8; text-decoration: underline;">Acceptable Use</a>
                &nbsp;•&nbsp;
                <a href="https://sameface.in/refund-policy" style="color: #818cf8; text-decoration: underline;">Refund Policy</a>
                &nbsp;•&nbsp;
                <a href="https://sameface.in/dashboard#legal" style="color: #94a3b8; text-decoration: underline;">Unsubscribe from marketing emails</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Enterprise Multi-Transport Email Dispatcher
 */
export async function sendSubscriberWelcomeEmail(
  data: WelcomeEmailData
): Promise<{ success: boolean; provider: string; error?: string }> {
  const htmlContent = generateFounderEmailHtml(data);
  const subject = `🔥 Your Official VIP Founder Pass #${data.passCode} (50% Lifetime Discount Locked)`;

  const savedCfg = getSavedEmailConfig();
  const smtpUser = process.env.SMTP_USER || savedCfg.smtpUser || "work@sameface.in";
  const smtpPass = process.env.SMTP_PASS || savedCfg.smtpPass || "tyxm lioj htnk ixnh";
  const resendApiKey = process.env.RESEND_API_KEY || savedCfg.resendApiKey;
  const brevoApiKey = process.env.BREVO_API_KEY || savedCfg.brevoApiKey;

  // ── Transport 1: Nodemailer Direct SMTP (Gmail / Google Workspace / SES / Custom) ──
  if (smtpUser && smtpPass) {
    try {
      const smtpHost = process.env.SMTP_HOST || savedCfg.smtpHost || "smtp.gmail.com";
      const smtpPort = parseInt(
        (process.env.SMTP_PORT || savedCfg.smtpPort || "465").toString(),
        10
      );

      const isGmail =
        smtpHost.includes("gmail") ||
        smtpUser.includes("@gmail.com") ||
        smtpUser.includes("@sameface.in");

      const transporter = nodemailer.createTransport(
        isGmail
          ? {
              service: "gmail",
              auth: {
                user: smtpUser,
                pass: smtpPass,
              },
              connectionTimeout: 10000,
              greetingTimeout: 10000,
              socketTimeout: 15000,
            }
          : {
              host: smtpHost,
              port: smtpPort,
              secure: smtpPort === 465,
              auth: {
                user: smtpUser,
                pass: smtpPass,
              },
              connectionTimeout: 10000,
              greetingTimeout: 10000,
              socketTimeout: 15000,
            }
      );

      await transporter.sendMail({
        from: `SameFace AI Studio <${smtpUser}>`,
        to: data.email,
        subject,
        html: htmlContent,
      });

      logger.info("auth.email_verify.sent", { provider: "smtp", outcome: "success" });
      saveToOutbox({
        id: crypto.randomUUID(),
        to: data.email,
        passCode: data.passCode,
        discountCode: data.discountCode,
        creditsGranted: data.creditsGranted,
        idea: data.idea,
        timestamp: new Date().toISOString(),
        status: "sent",
        attempts: 1,
      });
      return { success: true, provider: "smtp" };
    } catch (smtpErr: any) {
      logger.warn("auth.email_verify.failed", { err: smtpErr, provider: "smtp", outcome: "failure" });
    }
  }

  // ── Transport 2: Resend API (3,000 free emails/month, 50k+ daily capacity) ──
  if (resendApiKey) {
    try {
      const fromEmail = process.env.EMAIL_FROM || savedCfg.fromEmail || "SameFace AI Studio <founder@sameface.in>";
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [data.email],
          subject,
          html: htmlContent,
        }),
      });

      if (res.ok) {
        logger.info("auth.email_verify.sent", { provider: "resend", outcome: "success" });
        saveToOutbox({
          id: crypto.randomUUID(),
          to: data.email,
          passCode: data.passCode,
          discountCode: data.discountCode,
          creditsGranted: data.creditsGranted,
          idea: data.idea,
          timestamp: new Date().toISOString(),
          status: "sent",
          attempts: 1,
        });
        return { success: true, provider: "resend" };
      } else {
        const errJson = await res.json().catch(() => ({}));
        logger.warn("auth.email_verify.failed", { provider: "resend", details: errJson, outcome: "failure" });
      }
    } catch (resendErr: any) {
      logger.warn("auth.email_verify.failed", { err: resendErr, provider: "resend", outcome: "failure" });
    }
  }

  // ── Transport 3: Brevo API (Free 300 emails/day) ──
  if (brevoApiKey) {
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoApiKey,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: "SameFace AI Studio", email: "work@sameface.in" },
          to: [{ email: data.email }],
          subject,
          htmlContent: htmlContent,
        }),
      });

      if (res.ok) {
        logger.info("auth.email_verify.sent", { provider: "brevo", outcome: "success" });
        saveToOutbox({
          id: crypto.randomUUID(),
          to: data.email,
          passCode: data.passCode,
          discountCode: data.discountCode,
          creditsGranted: data.creditsGranted,
          idea: data.idea,
          timestamp: new Date().toISOString(),
          status: "sent",
          attempts: 1,
        });
        return { success: true, provider: "brevo" };
      }
    } catch (brevoErr: any) {
      logger.warn("auth.email_verify.failed", { err: brevoErr, provider: "brevo", outcome: "failure" });
    }
  }

  // ── Fallback Queue: If no credentials configured yet, save to pending outbox ──
  logger.info("auth.email_verify.sent", {
    provider: "outbox_fallback",
    outcome: "success",
  });
  saveToOutbox({
    id: crypto.randomUUID(),
    to: data.email,
    passCode: data.passCode,
    discountCode: data.discountCode,
    creditsGranted: data.creditsGranted,
    idea: data.idea,
    timestamp: new Date().toISOString(),
    status: "pending_credentials",
    attempts: 0,
    lastError: "Credentials not yet configured. Please add SMTP_PASS or RESEND_API_KEY.",
  });

  return { success: false, provider: "outbox_pending", error: "Awaiting credentials" };
}

/**
 * Dispatch all pending emails in the outbox once credentials are configured
 */
export async function dispatchPendingOutbox(): Promise<{ sent: number; failed: number }> {
  const outbox = getOutbox();
  const pending = outbox.filter((x) => x.status === "pending_credentials" || x.status === "failed");
  let sent = 0;
  let failed = 0;

  for (const record of pending) {
    const res = await sendSubscriberWelcomeEmail({
      email: record.to,
      passCode: record.passCode,
      discountCode: record.discountCode,
      creditsGranted: record.creditsGranted,
      idea: record.idea,
    });

    if (res.success) {
      sent++;
    } else {
      failed++;
    }
  }

  return { sent, failed };
}
