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

  // firebase-admin resolves GOOGLE_APPLICATION_CREDENTIALS / ADC automatically.
  return undefined;
}

let _app: App | undefined;
let _db: Firestore | undefined;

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

/**
 * Firebase Admin Firestore — server-side singleton.
 * Settings are applied exactly once, before the instance is returned to callers.
 */
export function getAdminDb(): Firestore {
  if (_db) return _db;

  const db = getFirestore(getAdminApp());
  db.settings({ ignoreUndefinedProperties: true });
  _db = db;
  return db;
}
