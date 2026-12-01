import "server-only";

import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { Transaction, DocumentReference } from "firebase-admin/firestore";
import {
  AUDIT_ACTION_META,
  AuditActionSchema,
  AuditLogDocSchema,
  type AuditAction,
} from "@sameface/shared/entities";
import { SCHEMA_VERSION_CURRENT } from "@sameface/shared/limits";
import {
  auditHashInput,
  generateEntryId,
  getScopeKey,
  hashActorId,
  redactDiff,
  truncateIp,
  validateActorRef,
  validateIdempotencyKey,
} from "./helpers.js";
import { createAuditConfig, type AuditWriterConfig } from "./config.js";
import { verifyChain } from "./verification.js";
import type { AuditOutboxDocument } from "./outbox.js";

export interface AuditInput {
  action: AuditAction | string;
  scopeKey?: string;
  actor: { type: string; id: string; role?: string };
  target: { type: string; id: string; workspaceId?: string };
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  reason?: string;
  traceId?: string;
  requestId?: string;
  clientIp?: string;
  userAgentFamily?: string;
  idempotencyKey?: string;
  criticalityOverride?: "critical" | "best-effort";
}

export interface AppendResult {
  entryId: string;
  seq: number;
  hash: string;
  deduplicated: boolean;
}

interface NormalizedAuditInput extends AuditInput {
  action: AuditAction;
  scopeKey: string;
  traceId: string;
  at: Date;
  criticality: "critical" | "best-effort";
  ipTruncated?: string;
  beforeRedacted?: string;
  afterRedacted?: string;
  requestHash: string;
}

export interface PreparedAuditHandle {
  /** Provisional until commit; use the AppendResult returned by commitPrepared. */
  entryId: string;
  seq: number;
  hash: string;
  entryData: Record<string, unknown>;
  scopeKey: string;
  commit(tx: Transaction): Promise<AppendResult>;
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function keyId(key: string): string {
  return sha256(key);
}

function normalizeActor(
  actor: AuditInput["actor"],
  salt: string
): AuditInput["actor"] {
  const shouldHash = actor.type === "user" || actor.type === "admin";
  const alreadyHashed = /^[0-9a-f]{16}$/.test(actor.id);
  return {
    ...actor,
    id: shouldHash && !alreadyHashed ? hashActorId(actor.id, salt) : actor.id,
  };
}

function sanitizeRequestId(requestId?: string): string | undefined {
  return requestId
    ? requestId.replace(/[^A-Za-z0-9._:-]/g, "_").slice(0, 128)
    : undefined;
}

function normalizeTraceId(traceId?: string): string {
  if (!traceId) return randomBytes(16).toString("hex");
  const compact = traceId.replace(/-/g, "").toLowerCase();
  return /^[0-9a-f]{32}$/.test(compact) ? compact : sha256(traceId).slice(0, 32);
}

function requestFingerprint(
  input: AuditInput,
  safe: {
    actor: AuditInput["actor"];
    ipTruncated?: string;
    beforeRedacted?: string;
    afterRedacted?: string;
    requestId?: string;
    traceId: string;
  }
): string {
  const stable = JSON.stringify({
    action: input.action,
    scopeKey: input.scopeKey ?? null,
    actor: safe.actor,
    target: input.target,
    before: safe.beforeRedacted ?? null,
    after: safe.afterRedacted ?? null,
    reason: input.reason ?? null,
    traceId: safe.traceId,
    requestId: safe.requestId ?? null,
    clientIp: safe.ipTruncated ?? null,
    userAgentFamily: input.userAgentFamily ?? null,
    criticalityOverride: input.criticalityOverride ?? null,
  });
  return sha256(stable);
}

export function createAuditWriter(config: AuditWriterConfig) {
  const resolved = createAuditConfig(config);
  const { db, clock, logger } = resolved;
  const preparedInputs = new WeakMap<PreparedAuditHandle, NormalizedAuditInput>();

  async function prepareAudit(input: AuditInput): Promise<PreparedAuditHandle> {
    const action = AuditActionSchema.parse(input.action);
    const meta = AUDIT_ACTION_META[action];

    const actor = normalizeActor(input.actor, resolved.hashSalt);
    const actorValidation = validateActorRef(actor.id);
    if (!actorValidation.valid) {
      throw new Error(`Invalid audit actor reference: ${actorValidation.error}`);
    }
    if (input.idempotencyKey) {
      const keyValidation = validateIdempotencyKey(input.idempotencyKey);
      if (!keyValidation.valid) {
        throw new Error(`Invalid audit idempotency key: ${keyValidation.error}`);
      }
    }
    if (meta.requiresReason && !input.reason?.trim()) {
      throw new Error(`Action ${action} requires a reason`);
    }
    if (input.reason && input.reason.length > 500) {
      throw new Error("Audit reason exceeds 500 characters");
    }

    const scopeKey =
      input.scopeKey ??
      getScopeKey({
        workspaceId: input.target.workspaceId,
        isPlatformAction: !input.target.workspaceId,
        actorId: input.actor.id,
        shardCount: resolved.platformShardCount,
        hashSalt: resolved.hashSalt,
      });
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(scopeKey)) {
      throw new Error("Audit scope key must contain 1–128 URL-safe characters");
    }

    const at = clock();
    const normalized: NormalizedAuditInput = {
      ...input,
      actor,
      action,
      scopeKey,
      traceId: normalizeTraceId(input.traceId),
      requestId: sanitizeRequestId(input.requestId),
      at,
      criticality: input.criticalityOverride ?? meta.criticality,
      ipTruncated: truncateIp(input.clientIp),
      beforeRedacted: input.before
        ? redactDiff(input.before, meta.redactionProfile)
        : undefined,
      afterRedacted: input.after
        ? redactDiff(input.after, meta.redactionProfile)
        : undefined,
      requestHash: requestFingerprint(input, {
        actor,
        ipTruncated: truncateIp(input.clientIp),
        beforeRedacted: input.before ? redactDiff(input.before, meta.redactionProfile) : undefined,
        afterRedacted: input.after ? redactDiff(input.after, meta.redactionProfile) : undefined,
        requestId: sanitizeRequestId(input.requestId),
        traceId: normalizeTraceId(input.traceId),
      }),
    };

    const provisionalId = generateEntryId(scopeKey, 1);
    const handle: PreparedAuditHandle = {
      entryId: provisionalId,
      seq: 0,
      hash: "",
      scopeKey,
      entryData: {
        scopeKey,
        action,
        actor,
        target: input.target,
        traceId: normalized.traceId,
      },
      commit: async (tx) => {
        const [result] = await commitPrepared(tx, [handle]);
        if (!result) throw new Error("Audit commit returned no result");
        return result;
      },
    };
    preparedInputs.set(handle, normalized);
    return handle;
  }

  /**
   * Commits one or more prepared audit entries in the caller's transaction.
   * All chain-head and idempotency reads happen before any audit writes. This
   * is important when multiple entries share one scope and one transaction.
   */
  async function commitPrepared(
    tx: Transaction,
    handles: PreparedAuditHandle[]
  ): Promise<AppendResult[]> {
    if (handles.length === 0) return [];

    const inputs = handles.map((handle) => {
      const input = preparedInputs.get(handle);
      if (!input) throw new Error("Prepared audit handle belongs to another writer");
      return input;
    });

    const scopeKeys = [...new Set(inputs.map((input) => input.scopeKey))];
    const chainRefs = scopeKeys.map((scope) => db.collection("auditChains").doc(scope));
    const keyRefs = inputs.map((input) =>
      input.idempotencyKey
        ? db.collection("auditKeys").doc(keyId(input.idempotencyKey))
        : null
    );

    // Firestore requires every transaction read to precede every transaction write.
    const chainSnaps = await Promise.all(chainRefs.map((ref) => tx.get(ref)));
    const keySnaps = await Promise.all(
      keyRefs.map((ref) => (ref ? tx.get(ref) : Promise.resolve(null)))
    );

    const chainState = new Map<string, { seq: number; hash: string | null }>();
    chainSnaps.forEach((snap, index) => {
      const scope = scopeKeys[index];
      if (!scope) return;
      if (!snap.exists) {
        chainState.set(scope, { seq: 0, hash: null });
        return;
      }
      const data = snap.data();
      if (!data || !Number.isInteger(data.seq) || data.seq < 0) {
        throw new Error(`Audit chain head for ${scope} has an invalid sequence`);
      }
      if (data.seq > 0 && typeof data.lastHash !== "string") {
        throw new Error(`Audit chain head for ${scope} is missing its hash`);
      }
      chainState.set(scope, {
        seq: data.seq,
        hash: (data.lastHash as string | undefined) ?? null,
      });
    });

    const seenKeys = new Set<string>();
    for (const input of inputs) {
      if (input.idempotencyKey) {
        const id = keyId(input.idempotencyKey);
        if (seenKeys.has(id)) throw new Error("Duplicate audit idempotency key in one transaction");
        seenKeys.add(id);
      }
    }

    const results: Array<AppendResult | undefined> = new Array(handles.length);
    const newEntries: Array<{
      input: NormalizedAuditInput;
      result: AppendResult;
      entry: Record<string, unknown>;
      keyRef: DocumentReference | null;
    }> = [];

    for (let index = 0; index < inputs.length; index++) {
      const input = inputs[index]!;
      const keySnap = keySnaps[index];
      if (keySnap?.exists) {
        const existing = keySnap.data()!;
        if (existing.requestHash && existing.requestHash !== input.requestHash) {
          throw new Error("Audit idempotency key was already used for a different payload");
        }
        results[index] = {
          entryId: String(existing.entryId),
          seq: Number(existing.seq) || 0,
          hash: String(existing.contentHash ?? ""),
          deduplicated: true,
        };
        continue;
      }

      const state = chainState.get(input.scopeKey);
      if (!state) throw new Error(`Missing audit chain state for ${input.scopeKey}`);
      const seq = state.seq + 1;
      const entryId = generateEntryId(input.scopeKey, seq);
      const prevHash = state.hash;
      const entryWithoutHash: Record<string, unknown> = {
        id: entryId,
        scopeKey: input.scopeKey,
        seq,
        at: input.at,
        actor: {
          type: input.actor.type,
          id: input.actor.id,
          ...(input.actor.role ? { role: input.actor.role } : {}),
        },
        action: input.action,
        target: {
          type: input.target.type,
          id: input.target.id,
          ...(input.target.workspaceId ? { workspaceId: input.target.workspaceId } : {}),
        },
        ...(input.beforeRedacted ? { before: input.beforeRedacted } : {}),
        ...(input.afterRedacted ? { after: input.afterRedacted } : {}),
        ...(input.reason ? { reason: input.reason } : {}),
        traceId: input.traceId,
        ...(input.requestId ? { requestId: input.requestId } : {}),
        ...(input.ipTruncated ? { ipTruncated: input.ipTruncated } : {}),
        ...(input.userAgentFamily ? { userAgentFamily: input.userAgentFamily } : {}),
        prevHash,
        criticality: input.criticality,
        schemaVersion: SCHEMA_VERSION_CURRENT,
      };
      const hash = sha256(auditHashInput(entryWithoutHash as never, prevHash));
      const entry = AuditLogDocSchema.parse({ ...entryWithoutHash, hash }) as Record<string, unknown>;
      const result = { entryId, seq, hash, deduplicated: false };
      results[index] = result;
      newEntries.push({ input, result, entry, keyRef: keyRefs[index] });

      state.seq = seq;
      state.hash = hash;
    }

    // No reads below this line: only writes.
    for (const item of newEntries) {
      tx.create(db.collection("auditLogs").doc(item.result.entryId), item.entry);
      if (item.keyRef) {
        tx.create(item.keyRef, {
          key: item.input.idempotencyKey ? keyId(item.input.idempotencyKey) : null,
          entryId: item.result.entryId,
          scopeKey: item.input.scopeKey,
          seq: item.result.seq,
          contentHash: item.result.hash,
          requestHash: item.input.requestHash,
          createdAt: item.input.at,
        });
      }
      if (item.result.seq % resolved.checkpointInterval === 0) {
        tx.create(
          db.collection("auditCheckpoints").doc(`${item.input.scopeKey}-${item.result.seq}`),
          {
            scopeKey: item.input.scopeKey,
            fromSeq: Math.max(1, item.result.seq - resolved.checkpointInterval + 1),
            toSeq: item.result.seq,
            headHash: item.result.hash,
            count: resolved.checkpointInterval,
            createdAt: clock(),
          }
        );
      }
    }

    for (const [scopeKey, state] of chainState) {
      if (state.seq === 0) continue;
      const latest = newEntries.filter((item) => item.input.scopeKey === scopeKey).at(-1);
      if (!latest) continue;
      tx.set(
        db.collection("auditChains").doc(scopeKey),
        {
          scope: scopeKey,
          seq: state.seq,
          lastHash: state.hash,
          updatedAt: clock(),
          shard: scopeKey.startsWith("platform-shard-")
            ? Number(scopeKey.slice("platform-shard-".length))
            : 0,
        },
        { merge: true }
      );


    }

    return results.map((result) => {
      if (!result) throw new Error("Audit transaction did not produce a result");
      return result;
    });
  }

  async function appendInTransaction(
    tx: Transaction,
    input: AuditInput
  ): Promise<AppendResult> {
    const handle = await prepareAudit(input);
    const [result] = await commitPrepared(tx, [handle]);
    if (!result) throw new Error("Transactional audit append returned no result");
    return result;
  }

  async function append(input: AuditInput): Promise<AppendResult> {
    const handle = await prepareAudit(input);
    const [result] = await db.runTransaction((tx) => commitPrepared(tx, [handle]));
    if (!result) throw new Error("Audit append returned no result");
    return result;
  }

  async function appendBestEffort(input: AuditInput): Promise<{ queued: boolean }> {
    let payload: AuditInput | undefined;
    try {
      const action = AuditActionSchema.parse(input.action);
      const redactionProfile = AUDIT_ACTION_META[action].redactionProfile;
      const before = input.before
        ? (JSON.parse(redactDiff(input.before, redactionProfile)) as Record<string, unknown>)
        : undefined;
      const after = input.after
        ? (JSON.parse(redactDiff(input.after, redactionProfile)) as Record<string, unknown>)
        : undefined;

      payload = {
        ...input,
        actor: normalizeActor(input.actor, resolved.hashSalt),
        before,
        after,
        clientIp: truncateIp(input.clientIp),
        requestId: sanitizeRequestId(input.requestId),
        traceId: normalizeTraceId(input.traceId),
        idempotencyKey: input.idempotencyKey
          ? `audit-outbox:${sha256(input.idempotencyKey)}`
          : `audit-outbox:${randomUUID()}`,
        criticalityOverride: "best-effort",
      };

      await append(payload);
      return { queued: false };
    } catch (error) {
      if (!payload) {
        logger.error("Invalid best-effort audit payload; not queued", {
          action: input.action,
          error: String(error),
        });
        return { queued: false };
      }

      const outboxId = randomUUID();
      const record: AuditOutboxDocument = {
        id: outboxId,
        payload,
        attempts: 0,
        nextAttemptAt: clock(),
        lastError: String(error),
        deadLettered: false,
        createdAt: clock(),
      };
      try {
        await db.collection("auditOutbox").doc(outboxId).create(record);
        logger.warn("Audit append failed; queued for retry", {
          action: input.action,
          outboxId,
          error: String(error),
        });
        return { queued: true };
      } catch (queueError) {
        logger.error("Audit append and outbox enqueue both failed", {
          action: input.action,
          error: String(error),
          queueError: String(queueError),
        });
        return { queued: false };
      }
    }
  }

  async function drainOutbox(options: { limit?: number } = {}): Promise<{
    processed: number;
    failed: number;
    deadLettered: number;
  }> {
    const limit = Math.max(1, Math.min(options.limit ?? resolved.outboxBatchSize, 500));
    const snapshot = await db
      .collection("auditOutbox")
      .where("deadLettered", "==", false)
      .where("nextAttemptAt", "<=", clock())
      .orderBy("nextAttemptAt", "asc")
      .limit(limit)
      .get();

    let processed = 0;
    let failed = 0;
    let deadLettered = 0;

    for (const doc of snapshot.docs) {
      const data = doc.data() as AuditOutboxDocument;
      try {
        await append({
          ...data.payload,
          criticalityOverride: "best-effort",
        });
        await doc.ref.delete();
        processed++;
      } catch (error) {
        const attempts = data.attempts + 1;
        if (attempts >= resolved.maxOutboxRetries) {
          await doc.ref.update({
            attempts,
            lastError: String(error),
            deadLettered: true,
            deadLetteredAt: clock(),
          });
          deadLettered++;
        } else {
          const exponential = resolved.outboxBaseDelayMs * 2 ** (attempts - 1);
          const delay = Math.min(exponential, 5 * 60 * 1000);
          await doc.ref.update({
            attempts,
            lastError: String(error),
            nextAttemptAt: new Date(clock().getTime() + delay),
          });
          failed++;
        }
      }
    }

    return { processed, failed, deadLettered };
  }

  async function getChainHead(scopeKey: string): Promise<{ seq: number; hash: string } | null> {
    const snap = await db.collection("auditChains").doc(scopeKey).get();
    if (!snap.exists) return null;
    const data = snap.data();
    if (!data || typeof data.seq !== "number" || typeof data.lastHash !== "string") {
      return null;
    }
    return { seq: data.seq, hash: data.lastHash };
  }

  return {
    append,
    prepareAudit,
    commitPrepared,
    appendInTransaction,
    appendBestEffort,
    drainOutbox,
    getChainHead,
    verifyChain: (scopeKey: string) => verifyChain(db, { scopeKey }),
  };
}
