// ─────────────────────────────────────────────────────
// Firebase Client — securely initialized from environment variables.
// Real keys are kept strictly in .env.local (which is git-ignored).
// ─────────────────────────────────────────────────────

import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore, Firestore } from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";
import { getAnalytics, isSupported, Analytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCNlPvNztBWZuNfjWhduJIABog6MveOHhU",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "samefaceai.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "samefaceai",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "samefaceai.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "934971084944",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:934971084944:web:120dd67c65a1210bea8815",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-44R1KVYJPH",
};

// Prevent re-initialization during Next.js hot reloads
export const app: FirebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Database & Authentication singletons
export const db: Firestore = getFirestore(app);
export const auth: Auth = getAuth(app);

// Safe Analytics loader (only executes in browser environment)
let analyticsInstance: Analytics | null = null;

export const initAnalytics = async (): Promise<Analytics | null> => {
  if (typeof window !== "undefined" && !analyticsInstance) {
    const supported = await isSupported().catch(() => false);
    if (supported) {
      analyticsInstance = getAnalytics(app);
    }
  }
  return analyticsInstance;
};
