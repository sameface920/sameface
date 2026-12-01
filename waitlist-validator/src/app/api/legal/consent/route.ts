import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { getLegalDocument, type LegalDocSlug } from "@/lib/legal/content";
import { legalConfig } from "@/config/legal";

export const dynamic = "force-dynamic";

export type ConsentType =
  | "terms"
  | "privacy"
  | "marketing"
  | "eu_withdrawal_waiver";

export type ConsentSource =
  | "signup"
  | "google_first_login"
  | "checkout"
  | "reaccept"
  | "settings";

interface ConsentRequestBody {
  type: ConsentType;
  version?: string;
  source: ConsentSource;
  withdrawn?: boolean;
}

export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate user via Firebase Authorization Bearer token or session cookie
    const authHeader = req.headers.get("authorization");
    let uid: string | null = null;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.split("Bearer ")[1];
      if (adminAuth) {
        const decoded = await adminAuth.verifyIdToken(token);
        uid = decoded.uid;
      }
    }

    if (!uid) {
      // Check for session cookie fallback
      const sessionCookie = req.cookies.get("__session")?.value;
      if (sessionCookie && adminAuth) {
        try {
          const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
          uid = decoded.uid;
        } catch {
          // invalid session
        }
      }
    }

    if (!uid) {
      return NextResponse.json(
        { error: "Unauthorized: valid authentication token required." },
        { status: 401 }
      );
    }

    // 2. Validate request body
    const body: ConsentRequestBody = await req.json();
    const { type, source, withdrawn } = body;

    const validTypes: ConsentType[] = [
      "terms",
      "privacy",
      "marketing",
      "eu_withdrawal_waiver",
    ];
    const validSources: ConsentSource[] = [
      "signup",
      "google_first_login",
      "checkout",
      "reaccept",
      "settings",
    ];

    if (!type || !validTypes.includes(type)) {
      return NextResponse.json(
        { error: `Invalid consent type: ${type}` },
        { status: 400 }
      );
    }

    if (!source || !validSources.includes(source)) {
      return NextResponse.json(
        { error: `Invalid consent source: ${source}` },
        { status: 400 }
      );
    }

    // 3. Resolve version and document text hash server-side
    let docVersion = body.version;
    let textHash = "";

    if (type === "terms" || type === "privacy") {
      const slug: LegalDocSlug = type === "terms" ? "terms" : "privacy";
      const doc = getLegalDocument(slug);
      docVersion = doc.frontmatter.version;
      textHash = doc.textHash;
    } else if (type === "eu_withdrawal_waiver") {
      docVersion = "1.0.0";
      textHash = "eu_withdrawal_waiver_v1";
    } else if (type === "marketing") {
      docVersion = "1.0.0";
      textHash = "marketing_optin_v1";
    }

    if (!adminDb) {
      return NextResponse.json(
        { error: "Database service unavailable" },
        { status: 503 }
      );
    }

    // 4. Record consent in Firestore: users/{uid}/consents/{autoId}
    // Strict privacy constraint: DO NOT store IP addresses or full user agents
    const consentRef = adminDb
      .collection("users")
      .doc(uid)
      .collection("consents")
      .doc();

    const consentRecord = {
      id: consentRef.id,
      type,
      version: docVersion || "1.0.0",
      acceptedAt: FieldValue.serverTimestamp(),
      source,
      textHash,
      withdrawn: Boolean(withdrawn),
    };

    await consentRef.set(consentRecord);

    // 5. If type is terms, privacy, or marketing, update users/{uid} profile
    const userDocRef = adminDb.collection("users").doc(uid);

    if (type === "terms" || type === "privacy") {
      const termsVer =
        type === "terms"
          ? docVersion || legalConfig.documentVersions.terms.version
          : undefined;
      const privacyVer =
        type === "privacy"
          ? docVersion || legalConfig.documentVersions.privacy.version
          : undefined;

      const updateData: Record<string, any> = {
        "legal.acceptedAt": FieldValue.serverTimestamp(),
      };
      if (termsVer) updateData["legal.termsVersion"] = termsVer;
      if (privacyVer) updateData["legal.privacyVersion"] = privacyVer;

      await userDocRef.set(updateData, { merge: true });
    } else if (type === "marketing") {
      await userDocRef.set(
        {
          "preferences.marketingEmails": !withdrawn,
          "preferences.marketingUpdatedAt": FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    }

    return NextResponse.json({
      ok: true,
      consentId: consentRef.id,
      type,
      version: docVersion,
      withdrawn: Boolean(withdrawn),
    });
  } catch (error: any) {
    console.error("[api/legal/consent] Error recording consent:", error);
    return NextResponse.json(
      { error: "Failed to record legal consent", details: error.message },
      { status: 500 }
    );
  }
}
