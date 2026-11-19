import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { sanitizeInput, isValidEmail } from "@/lib/security";
import { getSavedEmailConfig } from "@/lib/email";
import nodemailer from "nodemailer";
import { logger } from "@sameface/logger";


const isVercel = !!process.env.VERCEL;
const DATA_DIR = isVercel ? path.join("/tmp", "sameface_data") : path.join(process.cwd(), "data");
const IDEAS_FILE = path.join(DATA_DIR, "ideas_feedback.json");

function ensureDataDir() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch {
    // Graceful fallback for serverless
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, message } = body;

    if (!email || !isValidEmail(email) || !message || message.trim().length === 0) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email and your message." },
        { status: 400 }
      );
    }

    const sanitizedEmail = sanitizeInput(email.toLowerCase().trim(), 120);
    const sanitizedName = sanitizeInput(name || "Anonymous Creator", 80);
    const sanitizedMessage = sanitizeInput(message.trim(), 1500);

    const record = {
      id: crypto.randomUUID(),
      name: sanitizedName,
      email: sanitizedEmail,
      message: sanitizedMessage,
      timestamp: new Date().toISOString(),
    };

    // Save to persistent file
    ensureDataDir();
    let ideas: any[] = [];
    if (fs.existsSync(IDEAS_FILE)) {
      try {
        ideas = JSON.parse(fs.readFileSync(IDEAS_FILE, "utf-8"));
      } catch {
        ideas = [];
      }
    }
    ideas.unshift(record);
    fs.writeFileSync(IDEAS_FILE, JSON.stringify(ideas, null, 2));

    logger.info("request.access.completed", { message: "Idea received", outcome: "success" });

    // Attempt to notify work@sameface.in if email transport configured
    const savedCfg = getSavedEmailConfig();
    const smtpUser = process.env.SMTP_USER || savedCfg.smtpUser;
    const smtpPass = process.env.SMTP_PASS || savedCfg.smtpPass;

    if (smtpUser && smtpPass) {
      try {
        const smtpHost = process.env.SMTP_HOST || savedCfg.smtpHost || "smtp.gmail.com";
        const smtpPort = parseInt((process.env.SMTP_PORT || savedCfg.smtpPort || "465").toString(), 10);
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: { user: smtpUser, pass: smtpPass },
        });

        await transporter.sendMail({
          from: `SameFace Idea Box <${smtpUser}>`,
          to: "work@sameface.in",
          subject: `💡 New Idea from ${sanitizedName} (${sanitizedEmail})`,
          text: `From: ${sanitizedName} <${sanitizedEmail}>\n\nMessage:\n${sanitizedMessage}\n\nTimestamp: ${record.timestamp}`,
        });
      } catch (err: any) {
        logger.warn("auth.email_verify.failed", { err });
      }
    }

    return NextResponse.json({ ok: true, message: "Idea received successfully" });
  } catch (err: any) {
    logger.error("request.access.failed", { err });
    return NextResponse.json(
      { ok: false, error: "Internal processing error" },
      { status: 500 }
    );
  }
}
