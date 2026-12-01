// ─────────────────────────────────────────────────────
// Firebase Admin SDK — Server-Side Only
// Initialized securely using private service account credentials.
// Keys are strictly loaded from .env.local / firebase-service-account.json (git-ignored).
// ─────────────────────────────────────────────────────

import { getApps, initializeApp, cert, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getAuth, type Auth } from "firebase-admin/auth";

interface ServiceAccountConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

function getServiceAccount(): ServiceAccountConfig | null {
  // Option 1: Parse from environment variables
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    };
  }

  // Option 2: Fallback from local git-ignored service account json
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const fs = require("fs");
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const path = require("path");
    const saPath = path.join(process.cwd(), "firebase-service-account.json");
    if (fs.existsSync(saPath)) {
      const localSa = JSON.parse(fs.readFileSync(saPath, "utf8"));
      return {
        projectId: localSa.project_id,
        clientEmail: localSa.client_email,
        privateKey: localSa.private_key,
      };
    }
  } catch {
    //
  }

  return null;
}

import { logger } from "@sameface/logger";

export function initFirebaseAdmin(): App | null {
  const existingApps = getApps();
  if (existingApps.length > 0) {
    return existingApps[0]!;
  }

  const credentials = getServiceAccount();
  if (!credentials) {
    logger.warn("system.startup.success", {
      message: "Firebase Admin credentials not found. Server admin SDK uninitialized.",
    });
    return null;
  }

  try {
    return initializeApp({
      credential: cert({
        projectId: credentials.projectId,
        clientEmail: credentials.clientEmail,
        privateKey: credentials.privateKey,
      }),
      storageBucket: `${credentials.projectId}.firebasestorage.app`,
    });
  } catch (err) {
    logger.error("system.startup.success", {
      err,
      message: "Firebase Admin initialization failed",
    });
    return null;
  }
}

// Singletons for server routes
export const adminApp: App | null = initFirebaseAdmin();
export const adminDb: Firestore | null = adminApp ? getFirestore(adminApp) : null;
export const adminAuth: Auth | null = adminApp ? getAuth(adminApp) : null;
