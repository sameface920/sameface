import { NextResponse } from "next/server";
import { verifySessionToken, getSavedWaitlist } from "@/lib/security";
import { logger } from "@sameface/logger";

export async function GET(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    if (!verifySessionToken(token)) {
      logger.warn("request.unauthorized.rejected", { outcome: "failure" });
      return NextResponse.json({ ok: false, error: "Unauthorized access" }, { status: 401 });
    }

    const emailMap = new Map<string, any>();

    // 1. Load waitlist records from local / server ledger
    try {
      const localWaitlist = getSavedWaitlist();
      for (const rec of localWaitlist) {
        if (rec.email) {
          emailMap.set(rec.email.toLowerCase().trim(), {
            id: rec.id || crypto.randomUUID(),
            passCode: rec.passCode || "SF-VIP-001",
            email: rec.email,
            idea: rec.idea || "sameface",
            useCase: rec.useCase || "Waitlist Applicant",
            pricePick: rec.pricePick || "",
            utm_source: rec.utm_source || "direct",
            utm_medium: rec.utm_medium || "",
            utm_campaign: rec.utm_campaign || "",
            referrer: rec.referrer || "",
            timestamp: rec.timestamp || new Date().toISOString(),
            createdAt: rec.timestamp || new Date().toISOString(),
          });
        }
      }
    } catch (e) {
      logger.warn("system.startup.success", { err: e, message: "Error loading local ledger" });
    }

    // 2. Fetch all real registered accounts from Firebase Authentication
    try {
      const { adminAuth } = await import("@/lib/firebase-admin");
      if (adminAuth) {
        const authUsers = await adminAuth.listUsers(1000);
        for (const user of authUsers.users) {
          if (!user.email) continue;
          const emailKey = user.email.toLowerCase().trim();
          const existing = emailMap.get(emailKey);

          const provider =
            user.providerData?.[0]?.providerId === "google.com"
              ? "Google OAuth"
              : "Email & Password";
          const createdAt = user.metadata.creationTime
            ? new Date(user.metadata.creationTime).toISOString()
            : new Date().toISOString();

          if (existing) {
            existing.useCase = user.displayName
              ? `${user.displayName} (Registered Account)`
              : existing.useCase;
            existing.utm_source = existing.utm_source || provider;
          } else {
            emailMap.set(emailKey, {
              id: user.uid,
              passCode: `SF-VIP-${user.uid.slice(0, 6).toUpperCase()}`,
              email: user.email,
              idea: "sameface",
              useCase: user.displayName
                ? `Registered User: ${user.displayName}`
                : "Registered Creator Account",
              pricePick: "Creator Member",
              utm_source: provider,
              utm_medium: "signup",
              utm_campaign: "organic",
              referrer: "",
              timestamp: createdAt,
              createdAt: createdAt,
            });
          }
        }
      }
    } catch (authErr) {
      logger.warn("system.startup.success", {
        err: authErr,
        message: "Could not fetch Firebase Auth users",
      });
    }

    const allRecords = Array.from(emailMap.values()).sort((a, b) => {
      const timeA = new Date(a.timestamp || a.createdAt || 0).getTime();
      const timeB = new Date(b.timestamp || b.createdAt || 0).getTime();
      return timeB - timeA;
    });

    return NextResponse.json({
      ok: true,
      waitlist: allRecords,
      totalCount: allRecords.length,
      creatorEmail: "work@sameface.in",
      creatorPhone: "9901337379",
      launchDate: "November 5, 2026",
    });
  } catch (err: any) {
    logger.error("request.access.failed", { err, outcome: "failure" });
    return NextResponse.json({ ok: false, error: "Server error fetching data" }, { status: 500 });
  }
}
