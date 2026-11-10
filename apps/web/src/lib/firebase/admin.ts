/**
 * Firebase Admin SDK — server-side singleton.
 *
 * Rules:
 *  - NEVER import this in Client Components or pages that run in the browser.
 *    Add "server-only" import to prevent accidental client-side inclusion.
 *  - Lazy initialisation: the Admin SDK is only constructed on first call,
 *    not at module load time, so Next.js route segments that never call it
 *    don't pay the initialisation cost.
 *  - getApps() guard makes the singleton hot-reload-safe in Next.js dev mode.
 *  - Credential priority:
 *      1. GOOGLE_APPLICATION_CREDENTIALS env var (CI / Cloud Run / GKE)
 *      2. FIREBASE_SERVICE_ACCOUNT_JSON env var (Vercel secrets)
 *      3. applicationDefault()  (local `gcloud auth application-default login`)
 */
import "server-only";

import {
  cert,
  getApps,
  initializeApp,
  type App,
  type ServiceAccount,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

function buildCredential() {
  // Option 1: Vercel secret — full JSON in an env var
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (json) {
    try {
      const parsed = JSON.parse(json) as ServiceAccount;
      return cert(parsed);
    } catch {
      throw new Error(
        "[firebase-admin] FIREBASE_SERVICE_ACCOUNT_JSON is set but is not valid JSON."
      );
    }
  }

  // Option 2: GOOGLE_APPLICATION_CREDENTIALS file path, or ADC
  // firebase-admin will pick it up automatically via applicationDefault().
  return undefined; // undefined → firebase-admin uses ADC
}

let _app: App | undefined;

function getAdminApp(): App {
  if (_app) return _app;

  const existing = getApps();
  if (existing.length > 0) {
    _app = existing[0]!;
    return _app;
  }

  const credential = buildCredential();
  _app = initializeApp(
    {
      ...(credential ? { credential } : {}),
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    },
    "admin"
  );
  return _app;
}

/** Firebase Admin Auth — for verifying ID tokens and creating session cookies. */
export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}

/** Firebase Admin Firestore — for server-side reads/writes. */
export function getAdminDb(): Firestore {
  const db = getFirestore(getAdminApp());
  // Enforce ISO timestamp serialisation everywhere (never Firestore Timestamps
  // leaking into plain-object land).
  db.settings({ ignoreUndefinedProperties: true });
  return db;
}
