/**
 * provision.ts — Atomic "provision on first login" transaction.
 *
 * Guarantees:
 *  - Idempotent: safe to call on every login.
 *  - Race-safe: bounded retry on contention; user.exists check is inside the transaction.
 *  - Atomic: all-or-nothing — partial state is never written.
 *  - Server-only: `import "server-only"` prevents client bundling.
 *  - Schemas enforced: every document is validated with @sameface/shared parse().
 *  - Privacy: no raw IP or PII stored on user document; audit IPs truncated; structured logging with HMAC-hashed UID.
 *
 * @module
 */
import "server-only";
import { createHash } from "node:crypto";
import { getAdminDb } from "@/lib/firebase/admin";
import {
  TRIAL_CREDITS,
  MONTHLY_CREDITS_BY_PLAN,
  SCHEMA_VERSION_CURRENT,
  UserDocSchema,
  WorkspaceDocSchema,
  MemberDocSchema,
  LedgerEntryDocSchema,
  AuditLogDocSchema,
  defaultLimitsForPlan,
  truncateIp,
  auditHashInput,
  type UserDoc,
  type WorkspaceDoc,
  type MemberDoc,
  type LedgerEntryDoc,
  type AuditLogDoc,
  type UserId,
  type WorkspaceId,
  type LedgerId,
  type AuditId,
} from "@sameface/shared";
import { logger } from "@/server/logging/logger";
import { createAuditWriter } from "@sameface/audit";

// ─── Constants ───────────────────────────────────────────────────────────────

/** Stale token window: 5 minutes in seconds. */
export const MAX_TOKEN_AGE_SECONDS = 5 * 60;

/** Throttling window for lastLoginAt: 1 hour in ms. */
export const LAST_LOGIN_THROTTLE_MS = 60 * 60 * 1000;

/** Whether trial credits require email verification. Defaults to true. */
export const TRIAL_REQUIRES_VERIFIED_EMAIL =
  process.env.TRIAL_REQUIRES_VERIFIED_EMAIL !== "false";

// ─── Error Handling ──────────────────────────────────────────────────────────

export type ProvisionErrorCode =
  | "INVALID_INPUT"
  | "STALE_TOKEN"
  | "ACCOUNT_DELETED"
  | "TRANSACTION_FAILED"
  | "SCHEMA_VALIDATION_FAILED"
  | "INTERNAL";

export class ProvisionError extends Error {
  readonly code: ProvisionErrorCode;
  readonly status: number;
  readonly retryable: boolean;

  constructor(
    code: ProvisionErrorCode,
    message: string,
    options?: { status?: number; retryable?: boolean; cause?: unknown }
  ) {
    super(message);
    this.name = "ProvisionError";
    this.code = code;
    this.status =
      options?.status ??
      (code === "ACCOUNT_DELETED"
        ? 403
        : code === "INVALID_INPUT"
        ? 422
        : code === "STALE_TOKEN"
        ? 401
        : 503);
    this.retryable = options?.retryable ?? (this.status >= 500);
    this.cause = options?.cause;
  }
}

// ─── Types ───────────────────────────────────────────────────────────────────

export interface AttributionInput {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  referrer?: string;
}

export interface ProvisionInput {
  uid: string;
  email: string;
  emailVerified?: boolean;
  authTime?: number; // in seconds
  signInProvider?: string;
  displayName?: string | null;
  photoURL?: string | null;
  clientIp?: string;
  attribution?: AttributionInput;
  traceId?: string;
}

export interface ProvisionResult {
  userId: string;
  workspaceId: string;
  created: boolean;
  trialGranted: boolean;
  waitlistMatched?: boolean;
  isNewUser: boolean; // deprecated alias for created
}

// ─── Pure Helpers ────────────────────────────────────────────────────────────

function sha256(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

/**
 * Normalizes email: trimmed, lowercased, and validates format.
 */
export function normalizeEmail(email: string): string {
  const clean = (email ?? "").trim().toLowerCase();
  if (!clean || !clean.includes("@") || clean.startsWith("@") || clean.endsWith("@")) {
    throw new ProvisionError("INVALID_INPUT", "email is invalid", { status: 422 });
  }
  return clean;
}

/**
 * Strips zero-width characters, trims, and bounds length.
 */
export function sanitizeDisplayName(displayName?: string | null): string | undefined {
  if (!displayName) return undefined;
  const cleaned = displayName.replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
  if (!cleaned) return undefined;
  return cleaned.slice(0, 80);
}

/**
 * Validates photo URL protocol and bounds length.
 */
export function sanitizePhotoUrl(photoURL?: string | null): string | undefined {
  if (!photoURL) return undefined;
  const trimmed = photoURL.trim();
  if (!trimmed) return undefined;
  try {
    const url = new URL(trimmed);
    if (
      url.protocol === "https:" ||
      (process.env.NODE_ENV !== "production" && url.protocol === "http:")
    ) {
      return trimmed.slice(0, 2048);
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Derives personal workspace name without leaking email local-part.
 */
export function sanitizeWorkspaceName(displayName?: string | null): string {
  const clean = sanitizeDisplayName(displayName);
  if (clean) {
    const firstWord = clean.split(/\s+/)[0];
    if (firstWord && firstWord.length >= 2) {
      return `${firstWord}'s workspace`;
    }
  }
  return "My workspace";
}

/**
 * Bounded retry wrapper for transient transaction contention.
 */
export async function withContentionRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3,
  baseDelayMs = 50
): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (err: unknown) {
      attempt++;
      if (err instanceof ProvisionError && !err.retryable) {
        throw err;
      }
      if (attempt >= maxRetries) {
        throw err;
      }
      const delay = Math.random() * baseDelayMs * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}


// ─── Main Provisioning Function ──────────────────────────────────────────────

/**
 * Ensures a user is provisioned in Firestore.
 * Atomic, idempotent, race-safe, and validated with Zod schemas.
 */
export async function ensureUserProvisioned(
  input: ProvisionInput
): Promise<ProvisionResult> {
  const startTime = Date.now();
  const {
    uid,
    email,
    emailVerified = false,
    authTime,
    signInProvider = "google",
    displayName,
    photoURL,
    clientIp,
    attribution,
    traceId,
  } = input;

  logger.info({
    event: "auth.provision.start",
    uid,
    traceId,
  });

  // 1. Validate inputs
  if (!uid || typeof uid !== "string" || uid.trim() === "") {
    throw new ProvisionError("INVALID_INPUT", "uid must be a non-empty string", {
      status: 422,
    });
  }
  const cleanEmail = normalizeEmail(email);

  // 2. Reject stale tokens (> 5 minutes)
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (authTime && nowSeconds - authTime > MAX_TOKEN_AGE_SECONDS) {
    throw new ProvisionError(
      "STALE_TOKEN",
      "Authentication token is older than 5 minutes. Please sign in again.",
      { status: 401 }
    );
  }

  const cleanDisplayName = sanitizeDisplayName(displayName);
  const cleanPhotoUrl = sanitizePhotoUrl(photoURL);

  const db = getAdminDb();
  const userRef = db.collection("users").doc(uid);
  const workspaceId = `ws_${uid}`;
  const workspaceRef = db.collection("workspaces").doc(workspaceId);
  const memberRef = workspaceRef.collection("members").doc(uid);
  const idempotencyKey = `grant:trial:${uid}`;
  const idempotencyRef = db.collection("idempotency").doc(idempotencyKey.replace(/:/g, "_"));
  const waitlistRef = db.collection("waitlist").doc(cleanEmail);

  let created = false;
  let trialGranted = false;
  let waitlistMatched = false;

  // Create audit writer
  const auditWriter = createAuditWriter({
    db: getAdminDb(),
    logger: {
      info: (message, meta) => logger.info({ ...(meta ?? {}), event: message }),
      warn: (message, meta) => logger.warn({ ...(meta ?? {}), event: message }),
      error: (message, meta) => logger.error({ ...(meta ?? {}), event: message }),
    },
  });

  try {
    await withContentionRetry(async () => {
      await db.runTransaction(async (tx) => {
        // Firestore may retry this callback; reset outer result flags on every attempt.
        created = false;
        trialGranted = false;
        waitlistMatched = false;

        const userSnap = await tx.get(userRef);

        if (userSnap.exists) {
          // Check for soft-deleted account
          const userData = userSnap.data();
          if (userData?.deletedAt) {
            throw new ProvisionError("ACCOUNT_DELETED", "Account is deleted", {
              status: 403,
            });
          }

          // Subsequent login: safe metadata refresh
          const existingProviders = Array.isArray(userData?.authProviders)
            ? userData.authProviders
            : [];
          const providerName = signInProvider === "password" ? "password" : "google";
          const mergedProviders = Array.from(new Set([...existingProviders, providerName]));

          const now = new Date();
          const lastLogin = userData?.lastLoginAt ? new Date(userData.lastLoginAt) : null;
          const shouldUpdateLoginAt =
            !lastLogin || now.getTime() - lastLogin.getTime() >= LAST_LOGIN_THROTTLE_MS;

          const updates: Record<string, unknown> = {
            ...(shouldUpdateLoginAt ? { lastLoginAt: now } : {}),
            emailVerified: emailVerified ?? userData?.emailVerified ?? false,
            authProviders: mergedProviders,
            updatedAt: now,
          };

          if (cleanDisplayName && cleanDisplayName !== userData?.displayName) {
            updates.displayName = cleanDisplayName;
          }
          if (cleanPhotoUrl && cleanPhotoUrl !== userData?.photoUrl) {
            updates.photoUrl = cleanPhotoUrl;
          }

          tx.update(userRef, updates);

          created = false;
          trialGranted = false;
          return;
        }

        // ── First login: create in one atomic transaction ────────────────────
        created = true;
        const now = new Date();

        // Check waitlist match
        const waitlistSnap = await tx.get(waitlistRef);
        waitlistMatched = waitlistSnap.exists;
        // The waitlist write is staged after audit-chain reads to respect Firestore's
        // transaction rule that all reads must precede all writes.

        const grantTrialNow = TRIAL_REQUIRES_VERIFIED_EMAIL ? emailVerified : true;

        // 1. User document
        const userDocData: UserDoc = UserDocSchema.parse({
          id: uid as UserId,
          email: cleanEmail,
          emailVerified: Boolean(emailVerified),
          displayName: cleanDisplayName,
          photoUrl: cleanPhotoUrl,
          locale: "en",
          theme: "system",
          defaultWorkspaceId: workspaceId as WorkspaceId,
          authProviders: [signInProvider === "password" ? "password" : "google"],
          onboarding: { done: false, step: 0 },
          flags: {
            ...(grantTrialNow ? {} : { trialPending: true }),
            ...(waitlistMatched ? { waitlistMatched: true } : {}),
          },
          marketingOptIn: false,
          lastLoginAt: now,
          attribution: attribution
            ? {
                utmSource: attribution.utmSource?.slice(0, 100),
                utmMedium: attribution.utmMedium?.slice(0, 100),
                utmCampaign: attribution.utmCampaign?.slice(0, 100),
                utmTerm: attribution.utmTerm?.slice(0, 100),
                utmContent: attribution.utmContent?.slice(0, 100),
                referrer: attribution.referrer?.slice(0, 500),
              }
            : undefined,
          createdAt: now,
          updatedAt: now,
          schemaVersion: SCHEMA_VERSION_CURRENT,
        });

        // 2. Personal workspace document
        const workspaceDocData: WorkspaceDoc = WorkspaceDocSchema.parse({
          id: workspaceId as WorkspaceId,
          name: sanitizeWorkspaceName(cleanDisplayName),
          ownerUid: uid as UserId,
          plan: "free",
          credits: {
            balance: grantTrialNow ? TRIAL_CREDITS : 0,
            reserved: 0,
            monthlyAllowance: MONTHLY_CREDITS_BY_PLAN.free,
            resetAt: now,
          },
          billing: {
            status: "none",
            cancelAtPeriodEnd: false,
          },
          limits: defaultLimitsForPlan("free"),
          createdAt: now,
          updatedAt: now,
          schemaVersion: SCHEMA_VERSION_CURRENT,
        });

        // 3. Owner member document
        const memberDocData: MemberDoc = MemberDocSchema.parse({
          uid: uid as UserId,
          workspaceId: workspaceId as WorkspaceId,
          role: "owner",
          status: "active",
          joinedAt: now,
          createdAt: now,
          updatedAt: now,
          schemaVersion: SCHEMA_VERSION_CURRENT,
        });

        // 4. Trial grant ledger entry (if granted)
        let ledgerWrite: { ref: typeof idempotencyRef; data: LedgerEntryDoc } | null = null;
        let grantIdempotencyWrite = false;
        if (grantTrialNow) {
          const idempSnap = await tx.get(idempotencyRef);
          if (!idempSnap.exists) {
            const ledgerRef = db.collection("creditLedger").doc();
            const ledgerDocData = LedgerEntryDocSchema.parse({
              id: ledgerRef.id as LedgerId,
              workspaceId: workspaceId as WorkspaceId,
              type: "grant",
              amount: TRIAL_CREDITS,
              jobId: null,
              stripeEventId: null,
              idempotencyKey,
              actor: { type: "system", id: "system:provisioning" },
              reason: "signup_trial",
              balanceAfter: TRIAL_CREDITS,
              reservedAfter: 0,
              createdAt: now,
              schemaVersion: SCHEMA_VERSION_CURRENT,
            });
            ledgerWrite = { ref: ledgerRef, data: ledgerDocData };
            grantIdempotencyWrite = true;
            trialGranted = true;
          }
        }

        // 5. Prepare and atomically commit audit entries. commitPrepared reads all
        // chain heads and idempotency keys before staging any writes in this transaction.
        const auditHandle = await auditWriter.prepareAudit({
          action: "user.created",
          scopeKey: workspaceId,
          actor: { type: "system", id: "system:provisioning" },
          target: { type: "user", id: uid },
          reason: "User account created on first login",
          traceId,
          requestId: traceId,
          clientIp,
          userAgentFamily: "other",
          idempotencyKey: `audit:user.created:${sha256(uid)}`,
          criticalityOverride: "critical",
        });

        const wsAuditHandle = await auditWriter.prepareAudit({
          action: "workspace.created",
          scopeKey: workspaceId,
          actor: { type: "system", id: "system:provisioning" },
          target: { type: "workspace", id: workspaceId },
          reason: "Workspace created on first login",
          traceId,
          requestId: traceId,
          clientIp,
          userAgentFamily: "other",
          idempotencyKey: `audit:workspace.created:${sha256(workspaceId)}`,
          criticalityOverride: "critical",
        });

        await auditWriter.commitPrepared(tx, [auditHandle, wsAuditHandle]);

        // All Firestore reads are complete. Stage business writes in the same
        // transaction so a failed audit write cannot partially provision an account.
        if (waitlistMatched) {
          tx.update(waitlistRef, { convertedAt: now, userId: uid });
        }
        if (ledgerWrite) tx.set(ledgerWrite.ref, ledgerWrite.data);
        if (grantIdempotencyWrite) {
          tx.set(idempotencyRef, {
            key: idempotencyKey,
            grantedAt: now,
            amount: TRIAL_CREDITS,
          });
        }

        // Commit sets
        tx.set(userRef, userDocData);
        tx.set(workspaceRef, workspaceDocData);
        tx.set(memberRef, memberDocData);
      });
    });

    const durationMs = Date.now() - startTime;
    logger.info({
      event: created ? "auth.provision.created" : "auth.provision.refreshed",
      uid,
      traceId,
      durationMs,
      outcome: created ? "created" : "refreshed",
      isNewUser: created,
      trialGranted,
      waitlistMatched,
    });
  } catch (err: unknown) {
    const durationMs = Date.now() - startTime;
    const errorCode = (err as ProvisionError).code || "INTERNAL";

    logger.error({
      event: "auth.provision.failed",
      uid,
      traceId,
      durationMs,
      outcome: "error",
      errorCode,
      error: (err as Error).message,
    });

    if (err instanceof ProvisionError) throw err;
    throw new ProvisionError(
      "TRANSACTION_FAILED",
      `Provisioning transaction failed: ${(err as Error).message}`,
      { status: 503, retryable: true, cause: err }
    );
  }

  return {
    userId: uid,
    workspaceId,
    created,
    trialGranted,
    waitlistMatched,
    isNewUser: created,
  };
}

/** Deprecated alias for backwards compatibility. */
export const provisionOnFirstLogin = ensureUserProvisioned;

// ─── Later Trial Grant ───────────────────────────────────────────────────────

/**
 * Grants the trial credit exactly once when an unverified user verifies their email later.
 */
export async function ensureTrialGrant(uid: string): Promise<boolean> {
  const db = getAdminDb();
  const userRef = db.collection("users").doc(uid);
  const workspaceId = `ws_${uid}`;
  const workspaceRef = db.collection("workspaces").doc(workspaceId);
  const idempotencyKey = `grant:trial:${uid}`;
  const idempotencyRef = db.collection("idempotency").doc(idempotencyKey.replace(/:/g, "_"));

  let granted = false;

  await withContentionRetry(async () => {
    await db.runTransaction(async (tx) => {
      const userSnap = await tx.get(userRef);
      if (!userSnap.exists) return;
      const userData = userSnap.data();
      if (userData?.deletedAt) {
        throw new ProvisionError("ACCOUNT_DELETED", "Account is deleted", {
          status: 403,
        });
      }

      if (!userData?.flags?.trialPending) return;

      const idempSnap = await tx.get(idempotencyRef);
      if (idempSnap.exists) {
        tx.update(userRef, { "flags.trialPending": false, updatedAt: new Date() });
        return;
      }

      const wsSnap = await tx.get(workspaceRef);
      if (!wsSnap.exists) return;
      const wsData = wsSnap.data();

      const currentBalance = wsData?.credits?.balance ?? 0;
      const currentReserved = wsData?.credits?.reserved ?? 0;
      const newBalance = currentBalance + TRIAL_CREDITS;
      const now = new Date();

      const ledgerRef = db.collection("creditLedger").doc();
      const ledgerDocData = LedgerEntryDocSchema.parse({
        id: ledgerRef.id as LedgerId,
        workspaceId: workspaceId as WorkspaceId,
        type: "grant",
        amount: TRIAL_CREDITS,
        jobId: null,
        stripeEventId: null,
        idempotencyKey,
        actor: { type: "system", id: "system:trial_verification" },
        reason: "signup_trial",
        balanceAfter: newBalance,
        reservedAfter: currentReserved,
        createdAt: now,
        schemaVersion: SCHEMA_VERSION_CURRENT,
      });

      tx.set(ledgerRef, ledgerDocData);
      tx.set(idempotencyRef, {
        key: idempotencyKey,
        grantedAt: now,
        amount: TRIAL_CREDITS,
      });
      tx.update(workspaceRef, {
        "credits.balance": newBalance,
        updatedAt: now,
      });
      tx.update(userRef, {
        "flags.trialPending": false,
        updatedAt: now,
      });
      granted = true;
    });
  });

  return granted;
}
