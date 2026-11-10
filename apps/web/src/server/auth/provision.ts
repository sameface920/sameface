/**
 * provision.ts — Atomic "provision on first login" transaction.
 *
 * Creates user document, personal workspace, owner membership,
 * trial credit ledger entry, and an audit log record in ONE
 * atomic Firestore transaction. Every subsequent call is a
 * safe no-op that only refreshes a small set of session fields.
 *
 * Guarantees:
 *  - Idempotent: safe to call on every login.
 *  - Race-safe: Firestore transactions retry automatically on
 *    contention; the user.exists check is inside the transaction.
 *  - Atomic: all-or-nothing — partial state is never written.
 *  - Server-only: `import "server-only"` prevents client bundling.
 *
 * @module
 */
import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ProvisionInput {
  /** Firebase Auth UID */
  uid: string;
  /** Email from the verified Firebase ID token */
  email: string;
  /** Display name (may be undefined for email-only sign-ups) */
  displayName?: string | null;
  /** Photo URL from OAuth provider (may be undefined) */
  photoURL?: string | null;
  /** IP address of the incoming request (for audit log) */
  clientIp: string;
}

export interface ProvisionResult {
  /** Whether this was the very first login (true) or a returning login (false) */
  isNewUser: boolean;
  /** Firestore document ID of the user document */
  userId: string;
  /** Firestore document ID of the personal workspace */
  workspaceId: string;
}

// ─── Constants ───────────────────────────────────────────────────────────────

/** Trial credit amount granted on account creation (in credits). */
const TRIAL_CREDITS = 100;

/** Workspace tier granted to new accounts. */
const TRIAL_PLAN = "free" as const;

// ─── Main function ────────────────────────────────────────────────────────────

/**
 * Provisions a new user (first login) or refreshes session metadata
 * (subsequent logins) in a single atomic Firestore transaction.
 *
 * @throws {ProvisionError} on validation failure or unrecoverable DB error.
 */
export async function provisionOnFirstLogin(
  input: ProvisionInput
): Promise<ProvisionResult> {
  const { uid, email, displayName, photoURL, clientIp } = input;

  if (!uid || typeof uid !== "string" || uid.trim() === "") {
    throw new ProvisionError("INVALID_INPUT", "uid must be a non-empty string");
  }
  if (!email || !email.includes("@")) {
    throw new ProvisionError("INVALID_INPUT", "email is invalid");
  }

  const db = getAdminDb();
  const now = FieldValue.serverTimestamp();
  const userRef = db.collection("users").doc(uid);

  // Personal workspace ID is deterministic from the uid so it is stable
  // across retries and can be computed without reading the DB first.
  const workspaceId = `ws_${uid}`;
  const workspaceRef = db.collection("workspaces").doc(workspaceId);
  const memberRef = workspaceRef.collection("members").doc(uid);
  const ledgerRef = db.collection("creditLedger").doc();
  const auditRef = db.collection("auditLogs").doc();

  let isNewUser = false;

  await db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userRef);

    if (!userSnap.exists) {
      // ── First login: create everything ────────────────────────────────
      isNewUser = true;

      // 1. User document
      tx.set(userRef, {
        uid,
        email,
        displayName: displayName ?? null,
        photoURL: photoURL ?? null,
        plan: TRIAL_PLAN,
        creditBalance: TRIAL_CREDITS,
        personalWorkspaceId: workspaceId,
        createdAt: now,
        updatedAt: now,
        lastLoginAt: now,
        lastLoginIp: clientIp,
        schemaVersion: 1,
      });

      // 2. Personal workspace document
      tx.set(workspaceRef, {
        id: workspaceId,
        name: `${displayName ?? email.split("@")[0]}'s Workspace`,
        slug: `personal-${uid}`,
        ownerId: uid,
        plan: TRIAL_PLAN,
        memberCount: 1,
        createdAt: now,
        updatedAt: now,
        schemaVersion: 1,
      });

      // 3. Owner membership document (sub-collection)
      tx.set(memberRef, {
        userId: uid,
        workspaceId,
        role: "owner",
        joinedAt: now,
        updatedAt: now,
        schemaVersion: 1,
      });

      // 4. Trial credit ledger entry
      tx.set(ledgerRef, {
        userId: uid,
        workspaceId,
        type: "credit",
        amount: TRIAL_CREDITS,
        reason: "trial_grant",
        balanceAfter: TRIAL_CREDITS,
        createdAt: now,
        schemaVersion: 1,
      });

      // 5. Audit log
      tx.set(auditRef, {
        actor: uid,
        action: "user.provisioned",
        targetType: "user",
        targetId: uid,
        metadata: {
          workspaceId,
          plan: TRIAL_PLAN,
          trialCredits: TRIAL_CREDITS,
          clientIp,
        },
        createdAt: now,
        schemaVersion: 1,
      });
    } else {
      // ── Subsequent login: refresh session metadata only ───────────────
      tx.update(userRef, {
        lastLoginAt: now,
        lastLoginIp: clientIp,
        // Refresh displayName / photoURL in case the user updated their
        // OAuth profile since the last login.
        ...(displayName !== undefined && { displayName: displayName ?? null }),
        ...(photoURL !== undefined && { photoURL: photoURL ?? null }),
        updatedAt: now,
      });
    }
  });

  return { isNewUser, userId: uid, workspaceId };
}

// ─── Error class ─────────────────────────────────────────────────────────────

export type ProvisionErrorCode =
  | "INVALID_INPUT"
  | "TRANSACTION_FAILED"
  | "RATE_LIMITED"
  | "INTERNAL";

export class ProvisionError extends Error {
  readonly code: ProvisionErrorCode;

  constructor(code: ProvisionErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = "ProvisionError";
    this.code = code;
    this.cause = cause;
  }
}
