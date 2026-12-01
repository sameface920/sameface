"use client";

// ─────────────────────────────────────────────────────────────
// Real-time Firebase Authentication Context with Enterprise Backend
// Supports Google Sign-In, Email/Password Sign-Up & Sign-In,
// Account Collision Detection & Unification, and Credit Tracking.
// ─────────────────────────────────────────────────────────────

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithCustomToken,
  sendPasswordResetEmail,
  signOut,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  EmailAuthProvider,
  updatePassword,
  updateEmail,
  verifyBeforeUpdateEmail,
  deleteUser,
  getIdTokenResult,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

import { parseAuthError, type AuthErrorInfo } from "@/lib/auth-errors";
import * as Sentry from "@sentry/nextjs";
import { setSentryUserContext } from "@/lib/sentry-user";
import ReAuthModal from "@/components/auth/ReAuthModal";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  credits: number;
  plan: "free" | "creator" | "pro" | "studio";
  providers?: string[];
  createdAt?: any;
  lastLoginAt?: any;
}

interface CheckEmailResult {
  ok: boolean;
  exists: boolean;
  hasGoogle?: boolean;
  hasPassword?: boolean;
  providers?: string[];
  message?: string;
  error?: string;
}

export interface ReAuthRequest {
  actionTitle: string;
  description?: string;
  onConfirmed?: () => Promise<void> | void;
}

export interface ReAuthModalState {
  isOpen: boolean;
  actionTitle: string;
  description?: string;
  onConfirmed?: () => Promise<void> | void;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, displayName: string) => Promise<void>;
  checkEmailStatus: (email: string) => Promise<CheckEmailResult>;
  sendResetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  formatAuthError: (error: any) => string;
  getAuthErrorInfo: (error: any, email?: string) => AuthErrorInfo;

  // Re-Authentication & Sensitive Security Operations
  reauthenticateWithPassword: (password: string) => Promise<void>;
  reauthenticateWithGoogle: () => Promise<void>;
  isRecentAuth: (maxAgeSeconds?: number) => Promise<boolean>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  changeEmail: (newEmail: string, currentPassword?: string) => Promise<void>;
  deleteAccount: (currentPassword?: string) => Promise<void>;
  triggerReAuth: (request: ReAuthRequest) => void;
  closeReAuthModal: () => void;
  reAuthModalState: ReAuthModalState;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export function formatAuthError(error: any): string {
  const parsed = parseAuthError(error);
  return parsed.message;
}

export function getAuthErrorInfo(error: any, email?: string): AuthErrorInfo {
  return parseAuthError(error, email);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [reAuthModalState, setReAuthModalState] = useState<ReAuthModalState>({
    isOpen: false,
    actionTitle: "",
  });

  // Sync or create user profile in Firestore
  const syncUserProfile = async (firebaseUser: User): Promise<UserProfile> => {
    try {
      const userRef = doc(db, "users", firebaseUser.uid);
      const snap = await getDoc(userRef);

      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        // Update last login timestamp in background
        setDoc(userRef, { lastLoginAt: serverTimestamp() }, { merge: true }).catch(() => {});
        setProfile(data);
        return data;
      } else {
        // First-time user: grant 1,000 complimentary credits
        const newProfile: UserProfile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || "",
          displayName: firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Creator"),
          photoURL: firebaseUser.photoURL || "",
          credits: 1000,
          plan: "free",
          providers: firebaseUser.providerData.map((p) => p.providerId),
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        };
        await setDoc(userRef, newProfile);
        setProfile(newProfile);
        return newProfile;
      }
    } catch (err) {
      Sentry.addBreadcrumb({ category: "auth.profile", message: "Firestore profile sync fallback", level: "warning" });
      const fallback: UserProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || "",
        displayName: firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Creator"),
        photoURL: firebaseUser.photoURL || "",
        credits: 1000,
        plan: "free",
        providers: firebaseUser.providerData.map((p) => p.providerId),
      };
      setProfile(fallback);
      return fallback;
    }
  };

  // Helper to exchange ID token for httpOnly session cookie
  const establishSessionCookie = async (firebaseUser: User) => {
    try {
      const idToken = await firebaseUser.getIdToken();
      await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
    } catch (err) {
      Sentry.addBreadcrumb({ category: "auth.session", message: "Session cookie exchange warning", level: "warning" });
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const synced = await syncUserProfile(currentUser);
        establishSessionCookie(currentUser);
        setSentryUserContext({
          uid: currentUser.uid,
          plan: synced?.plan || "free",
        });
      } else {
        setProfile(null);
        setSentryUserContext(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (user) {
      await syncUserProfile(user);
    }
  };

  // Google Sign-In with server-side account consolidation
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const result = await signInWithPopup(auth, provider);
    if (result.user) {
      setUser(result.user);
      try {
        const idToken = await result.user.getIdToken();
        const res = await fetch("/api/auth/sync-google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });
        const data = await res.json();
        if (data.ok && data.profile) {
          setProfile(data.profile);
        }
        await establishSessionCookie(result.user);
        return;
      } catch (syncErr) {
        Sentry.addBreadcrumb({ category: "auth.google", message: "Server sync-google fallback to client Firestore", level: "warning" });
      }
      await syncUserProfile(result.user);
      await establishSessionCookie(result.user);
    }
  };

  // Normal Email/Password Sign-In
  const signInWithEmail = async (email: string, pass: string) => {
    const result = await signInWithEmailAndPassword(auth, email.trim(), pass);
    if (result.user) {
      await syncUserProfile(result.user);
      await establishSessionCookie(result.user);
    }
  };

  // Enterprise Email/Password Sign-Up with Collision Detection & Provider Checks
  const signUpWithEmail = async (email: string, pass: string, displayName: string) => {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim(),
        password: pass,
        name: displayName.trim(),
      }),
    });

    const data = await res.json().catch(() => ({ ok: false, error: "Unable to process registration." }));

    if (!res.ok || !data.ok) {
      const err: any = new Error(data.error || "Failed to create account.");
      err.code = data.code || (res.status === 409 ? "auth/email-already-in-use" : "auth/internal-error");
      err.provider = data.provider;
      throw err;
    }

    // Authenticate the client using the generated custom token
    if (data.customToken) {
      const userCredential = await signInWithCustomToken(auth, data.customToken);
      if (userCredential.user) {
        setUser(userCredential.user);
        if (data.profile) {
          setProfile(data.profile);
        }
        await establishSessionCookie(userCredential.user);
      }
    }
  };

  // Preemptive email availability & provider check
  const checkEmailStatus = async (email: string): Promise<CheckEmailResult> => {
    try {
      const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      return await res.json();
    } catch {
      return { ok: false, exists: false };
    }
  };

  const sendResetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/session", { method: "DELETE" });
    } catch {
      //
    }
    await signOut(auth);
    setUser(null);
    setProfile(null);
  };

  // ─── RE-AUTHENTICATION & SENSITIVE SECURITY ACTIONS ───

  const triggerReAuth = (request: ReAuthRequest) => {
    setReAuthModalState({
      isOpen: true,
      actionTitle: request.actionTitle,
      description: request.description,
      onConfirmed: request.onConfirmed,
    });
  };

  const closeReAuthModal = () => {
    setReAuthModalState({
      isOpen: false,
      actionTitle: "",
      onConfirmed: undefined,
    });
  };

  const reauthenticateWithPassword = async (password: string) => {
    if (!auth.currentUser || !auth.currentUser.email) {
      throw new Error("No authenticated user found to re-authenticate.");
    }
    const credential = EmailAuthProvider.credential(auth.currentUser.email, password);
    await reauthenticateWithCredential(auth.currentUser, credential);
    await establishSessionCookie(auth.currentUser);
  };

  const reauthenticateWithGoogle = async () => {
    if (!auth.currentUser) {
      throw new Error("No authenticated user found to re-authenticate.");
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await reauthenticateWithPopup(auth.currentUser, provider);
    await establishSessionCookie(auth.currentUser);
  };

  const isRecentAuth = async (maxAgeSeconds: number = 300): Promise<boolean> => {
    if (!auth.currentUser) return false;
    try {
      const tokenResult = await getIdTokenResult(auth.currentUser);
      const authTime = new Date(tokenResult.authTime).getTime();
      return (Date.now() - authTime) / 1000 < maxAgeSeconds;
    } catch {
      return false;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!auth.currentUser) {
      throw new Error("You must be signed in to change your password.");
    }
    if (newPassword.length < 8) {
      throw new Error("New password must be at least 8 characters long.");
    }
    if (currentPassword) {
      await reauthenticateWithPassword(currentPassword);
    }
    await updatePassword(auth.currentUser, newPassword);
    await establishSessionCookie(auth.currentUser);
  };

  const changeEmail = async (newEmail: string, currentPassword?: string) => {
    if (!auth.currentUser) {
      throw new Error("You must be signed in to change your email.");
    }
    const targetEmail = newEmail.trim().toLowerCase();
    if (!targetEmail.includes("@")) {
      throw new Error("Please provide a valid new email address.");
    }
    if (currentPassword) {
      await reauthenticateWithPassword(currentPassword);
    }
    if (typeof verifyBeforeUpdateEmail === "function") {
      await verifyBeforeUpdateEmail(auth.currentUser, targetEmail);
    } else {
      await updateEmail(auth.currentUser, targetEmail);
    }
  };

  const deleteAccount = async (currentPassword?: string) => {
    if (!auth.currentUser) {
      throw new Error("You must be signed in to delete your account.");
    }
    if (currentPassword) {
      await reauthenticateWithPassword(currentPassword);
    }

    const idToken = await auth.currentUser.getIdToken();

    // 1. Server-side deletion of Firestore profile and session revocation
    try {
      await fetch("/api/auth/delete-account", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
      });
    } catch (err) {
      Sentry.addBreadcrumb({ category: "auth.delete", message: "Server delete-account warning", level: "warning" });
    }

    // 2. Client-side deletion of Firebase Auth user
    try {
      await deleteUser(auth.currentUser);
    } catch (err: any) {
      if (err.code !== "auth/user-not-found") {
        throw err;
      }
    }

    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        checkEmailStatus,
        sendResetPassword,
        logout,
        refreshProfile,
        formatAuthError,
        getAuthErrorInfo,
        reauthenticateWithPassword,
        reauthenticateWithGoogle,
        isRecentAuth,
        changePassword,
        changeEmail,
        deleteAccount,
        triggerReAuth,
        closeReAuthModal,
        reAuthModalState,
      }}
    >
      {children}
      <ReAuthModal />
    </AuthContext.Provider>
  );
}
