/**
 * Firebase client SDK — browser-side singleton.
 *
 * Rules:
 *  - Never import firebase-admin here (it crashes the browser bundle).
 *  - getApps() guard makes it safe to call in React strict-mode
 *    (double-invocation) and hot-reloads.
 *  - All NEXT_PUBLIC_* vars must be set in .env.local (dev) and
 *    Vercel project settings (staging/prod).
 */
import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
};

function getClientApp(): FirebaseApp {
  const existing = getApps();
  if (existing.length > 0) return existing[0]!;
  return initializeApp(firebaseConfig);
}

/** Returns the Firebase Auth instance for use in Client Components. */
export function getClientAuth(): Auth {
  return getAuth(getClientApp());
}
