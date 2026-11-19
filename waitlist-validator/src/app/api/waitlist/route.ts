import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  checkRateLimit,
  sanitizeInput,
  isValidEmail,
  saveWaitlistRecord,
  type WaitlistRecord,
} from "@/lib/security";
import { sendSubscriberWelcomeEmail } from "@/lib/email";
import { logger, withRequestLogging } from "@sameface/logger";


interface WaitlistPayload {
  email: string;
  idea: string;
  useCase?: string;
  pricePick?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  referrer?: string;
  hp_check?: string; // Anti-bot honeypot
}

export async function POST(req: Request) {
  try {
    // ── 1. IP extraction & Rate-Limiting ──
    const forwardedFor = req.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(",")[0].trim() : "127.0.0.1";
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);

    const rate = checkRateLimit(ip, 8, 60000); // Max 8 requests per minute per IP
    if (!rate.allowed) {
      return NextResponse.json(
        { ok: false, error: "Rate limit exceeded. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = (await req.json()) as WaitlistPayload;
    const { email, idea, useCase, pricePick, utm_source, utm_medium, utm_campaign, referrer, hp_check } = body;

    // ── 2. Anti-Bot Honeypot ──
    if (hp_check && hp_check.length > 0) {
      // Fake success for automated bots
      return NextResponse.json({ ok: true, status: "processed" });
    }

    // ── 3. Strict Email Validation ──
    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ ok: false, error: "Please provide a valid email address." }, { status: 400 });
    }

    const normalizedEmail = sanitizeInput(email.toLowerCase().trim(), 120);
    const sanitizedIdea = sanitizeInput(idea || "sameface", 40);
    const sanitizedUseCase = sanitizeInput(useCase || "", 300);
    const sanitizedPricePick = sanitizeInput(pricePick || "", 60);
    const sanitizedUtmSource = sanitizeInput(utm_source || "direct", 60);
    const sanitizedUtmMedium = sanitizeInput(utm_medium || "", 60);
    const sanitizedUtmCampaign = sanitizeInput(utm_campaign || "", 60);
    const sanitizedReferrer = sanitizeInput(referrer || "", 150);

    const timestamp = new Date().toISOString();
    const founderNumber = 954 + Math.floor(Math.random() * 40);
    const passCode = `${sanitizedIdea === "bhasha" ? "BHARAT" : "SF"}-VIP-${founderNumber}`;
    const discountCode = sanitizedIdea === "bhasha" ? "BHARAT50" : "FOUNDER50";
    const creditsGranted = 1000;

    const leadRecord: WaitlistRecord = {
      id: crypto.randomUUID(),
      passCode,
      email: normalizedEmail,
      idea: sanitizedIdea,
      useCase: sanitizedUseCase,
      pricePick: sanitizedPricePick,
      utm_source: sanitizedUtmSource,
      utm_medium: sanitizedUtmMedium,
      utm_campaign: sanitizedUtmCampaign,
      referrer: sanitizedReferrer,
      timestamp,
      discountCode,
      creditsGranted,
      ipHash,
    };

    // ── 4. Save to Persistent Server Ledger (Bulletproof Zero-Loss) ──
    saveWaitlistRecord(leadRecord);
    logger.info("auth.signup.success", { creditsGranted, outcome: "success" });

    // ── 5. Welcome Email to Subscriber (Awaited for Vercel Serverless stability) ──
    try {
      await sendSubscriberWelcomeEmail({
        email: normalizedEmail,
        passCode,
        discountCode,
        creditsGranted,
        idea: sanitizedIdea,
        useCase: sanitizedUseCase,
      });
    } catch (emailErr) {
      logger.warn("auth.email_verify.failed", { err: emailErr });
    }

    // ── 5. Optional Webhook Integration (if WEBHOOK_URL configured) ──
    const externalWebhook = process.env.WEBHOOK_URL;
    if (externalWebhook) {
      try {
        await fetch(externalWebhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(leadRecord),
        });
      } catch (webhookErr) {
        logger.warn("job.step.failed", { err: webhookErr, step: "external_webhook" });
      }
    }

    return NextResponse.json({
      ok: true,
      passCode,
      discountCode,
      creditsGranted,
      emailStatus: "Dispatched to subscriber",
      launchDate: "November 5, 2026",
    });
  } catch (err: any) {
    logger.error("request.access.failed", { err });
    return NextResponse.json(
      { ok: false, error: "Internal processing error. Please try again." },
      { status: 500 }
    );
  }
}
