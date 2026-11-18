/**
 * Audit Writer — Core Implementation
 *
 * Server-only, append-only, tamper-evident audit trail writer.
 * Provides transactional and async append methods with idempotency.
 */
import "server-only";
import { Firestore, Transaction, WriteBatch, Timestamp, FieldValue } from 'firebase-admin/firestore';
import { createHash } from 'node:crypto';
import { AUDIT_DIFF_MAX_BYTES } from '@sameface/shared/limits';
import {
  AuditAction,
  AuditActionMeta,
  AUDIT_ACTION_META,
  Criticality,
  AuditLogDoc,
  AuditActor,
  AuditTarget,
  AUDIT_ACTIONS,
} from '@sameface/shared/entities/audit';
import {
  hashActorId,
  getScopeKey,
  generateEntryId,
  sha256,
  auditHashInput,
  truncateIp,
  validateActorRef,
  validateIdempotencyKey,
  redactPii,
  redactDiff,
  generateId,
  validateActorRef,
  validateIdempotencyKey,
} from './helpers.js';
import { AuditWriterConfig, createAuditConfig, DEFAULT_CONFIG } from './config.js';

/**
 * Input for creating an audit entry
 */
export interface AuditInput {
  /** The action being audited (must be in AUDIT_ACTIONS registry) */
  action: AuditAction;
  /** Scope key: workspaceId, 'platform', or 'platform-shard-N' */
  scopeKey: string;
  /** Actor performing the action */
  actor: Omit<AuditActor, 'type'> & { type: string };
  /** Target entity affected by the action */
  target: AuditTarget;
  /** State before the action (will be redacted) */
  before?: Record<string, unknown>;
  /** State after the action (will be redacted) */
  after?: Record<string, unknown>;
  /** Human-readable reason (required for admin/critical actions) */
  reason?: string;
  /** Distributed trace ID */
  traceId?: string;
  /** Request correlation ID */
  requestId?: string;
  /** Client IP (will be truncated) */
  clientIp?: string;
  /** User agent family */
  userAgentFamily?: string;
  /** Idempotency key for deduplication */
  idempotencyKey?: string;
  /** Criticality override (defaults to action's registry value) */
  criticalityOverride?: 'critical' | 'best-effort';
}

/**
 * Result of an append operation
 */
export interface AppendResult {
  entryId: string;
  seq: number;
  hash: string;
  deduplicated: boolean;
}

/**
 * PrepareAuditHandle - returned by prepareAudit for use in transactions
 */
export interface PrepareAuditHandle {
  entryId: string;
  seq: number;
  hash: string;
  auditRef: ReturnType<Firestore['collection']>['doc'];
  chainRef: ReturnType<Firestore['collection']>['doc'];
  keyRef: ReturnType<Firestore['collection']>['doc'];
  entryData: AuditLogDocInput;
}

/** Internal input shape for audit entry creation */
interface AuditLogDocInput {
  id: string;
  scopeKey: string;
  seq: number;
  at: Date;
  actor: {
    type: string;
    id: string;
    role?: string;
  };
  action: string;
  target: {
    type: string;
    id: string;
    workspaceId?: string;
  };
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  reason?: string;
  traceId?: string;
  requestId?: string;
  ipTruncated?: string;
  userAgentFamily?: string;
  prevHash: string | null;
  hash: string;
  criticality: 'critical' | 'best-effort';
  schemaVersion: number;
}

/**
 * Creates an audit writer instance.
 *
 * @param config - Writer configuration
 * @returns Writer API: { append, appendInTransaction, appendBestEffort, drainOutbox }
 */
export function createAuditWriter(config: {
  db: any; // Firestore
  clock?: () => Date;
  hashSalt?: string;
  logger?: { info: (msg: string, meta?: Record<string, unknown>) => void; warn: (msg: string, meta?: Record<string, unknown>) => void; error: (msg: string, meta?: Record<string, unknown>) => void };
  platformShardCount?: number;
  checkpointInterval?: number;
  maxOutboxRetries?: number;
  outboxBaseDelayMs?: number;
  outboxBatchSize?: number;
}) {
  const db = config.db;
  const clock = config.clock ?? (() => new Date());
  const logger = config.logger ?? {
    info: (msg, meta) => console.log(JSON.stringify({ level: 'info', message: msg, ...meta })),
    warn: (msg, meta) => console.warn(JSON.stringify({ level: 'warn', message: msg, ...meta })),
    error: (msg, meta) => console.error(JSON.stringify({ level: 'error', message: msg, ...meta })),
  };

  // Import hash function dynamically to avoid top-level crypto import
  const { sha256, auditHashInput, truncateIp, hashActorId, validateActorRef, validateIdempotencyKey, redactDiff, getScopeKey, generateEntryId, auditHashInput } = require('./helpers.js');

  const AUDIT_HMAC_SALT = process.env.AUDIT_HMAC_SALT || 'sameface-audit-hmac-salt';
  const AUDIT_HMAC_SALT_LOCAL = process.env.AUDIT_HMAC_SALT || 'sameface-audit-hmac-salt';

  // Genesis hash for first entry in a chain
  const GENESIS_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

  // In-memory cache for chain heads (populated on first read per scope)
  const chainHeadCache = new Map<string, { seq: number; hash: string }>();

  /**
   * Reads the chain head for a scope, with caching.
   */
  async function getChainHead(scopeKey: string): Promise<{ seq: number; hash: string } | null> {
    // Check cache first
    const cached = chainHeadCache.get(scopeKey);
    if (cached) return cached;

    const chainRef = db.collection('auditChains').doc(scopeKey);
    const snap = await chainRef.get();
    if (!snap.exists) return null;

    const data = snap.data();
    if (!data || typeof data.seq !== 'number' || !data.lastHash) return null;

    const result = { seq: data.seq, hash: data.lastHash };
    chainHeadCache.set(scopeKey, result);
    return result;
  }

  /**
   * Invalidates the chain head cache for a scope.
   */
  function invalidateChainHeadCache(scopeKey: string) {
    chainHeadCache.delete(scopeKey);
  }

  /**
   * Validates input and builds the audit entry data.
   */
  async function prepareAuditEntry(input: {
    action: string;
    scopeKey: string;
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
    criticalityOverride?: 'critical' | 'best-effort';
  }) {
    // Validate action exists in registry
    const action = require('@sameface/shared/entities/audit').AuditActionSchema.parse(input.action);
    const meta = require('@sameface/shared/entities/audit').AUDIT_ACTION_META[action as string];

    // Validate actor ref
    const actorRefValidation = require('./helpers.js').validateActorRef(input.actor.id);
    if (!actorRefValidation.valid) {
      throw new Error(`Invalid actor ref: ${actorRefValidation.error}`);
    }

    // Validate idempotency key if provided
    if (input.idempotencyKey) {
      const keyValidation = require('./helpers.js').validateIdempotencyKey(input.idempotencyKey);
      if (!keyValidation.valid) {
        throw new Error(`Invalid idempotency key: ${keyValidation.error}`);
      }
    }

    // Determine criticality
    const criticality = input.criticalityOverride ?? 'critical';

    // Validate reason requirement
    if (meta.requiresReason && !input.reason) {
      throw new Error(`Action ${input.action} requires a reason`);
    }
    if (input.reason && input.reason.length < 10) {
      throw new Error('Reason must be at least 10 characters for admin actions');
    }
    if (input.reason && input.reason.length > 500) {
      throw new Error('Reason exceeds max length (500)');
    }

    // Validate actor ref format
    const actorRefValidation = require('./helpers.js').validateActorRef(input.actor.id);
    if (!actorRefValidation.valid) {
      throw new Error(`Invalid actor ref: ${actorRefValidation.error}`);
    }

    // Truncate IP if provided
    const ipTruncated = input.clientIp ? require('./helpers.js').truncateIp(input.clientIp) : undefined;

    // Determine scope key
    const scopeKey = input.scopeKey || require('./helpers.js').getScopeKey({
      workspaceId: input.target.workspaceId,
      isPlatformAction: !input.target.workspaceId,
      actorId: input.actor.id,
      shardCount: 1, // TODO: config
    });

    // Get chain head to determine seq and prevHash
    const chainHead = await getChainHead(scopeKey);
    const seq = (chainHead?.seq ?? 0) + 1;
    const prevHash = chainHead?.hash ?? null;

    // Build entry without hash
    const entryWithoutHash: Record<string, unknown> = {
      id: require('./helpers.js').generateEntryId(scopeKey, chainHead ? (chainHead.seq + 1) : 1),
      scopeKey,
      seq: chainHead ? chainHead.seq + 1 : 1,
      at: new Date(),
      actor: {
        type: input.actor.type,
        id: input.actor.id,
        role: input.actor.role,
      },
      action: input.action,
      target: {
        type: input.target.type,
        id: input.target.id,
        workspaceId: input.target.workspaceId,
      },
      before: input.before ? require('./helpers.js').redactDiff(input.before, 'standard') : undefined,
      after: input.after ? require('./helpers.js').redactDiff(input.after, 'standard') : undefined,
      reason: input.reason,
      traceId: input.traceId,
      requestId: input.requestId,
      ipTruncated: input.clientIp ? require('./helpers.js').truncateIp(input.clientIp) : undefined,
      userAgentFamily: input.userAgentFamily,
      prevHash: chainHead?.hash ?? null,
      criticality: 'critical',
      schemaVersion: 1,
    };

    // Compute hash
    const hashInput = require('./helpers.js').auditHashInput(entry, prevHash);
    const hash = await require('./helpers.js').sha256(hashInput);

    const entryId = require('./helpers.js').generateEntryId(scopeKey, chainHead ? chainHead.seq + 1 : 1);

    const fullEntry = {
      ...entry,
      id: entryId,
      hash,
    };

    return { entryId, seq: chainHead ? chainHead.seq + 1 : 1, hash, fullEntry, prevHash };
  }

  /**
   * Appends an audit entry in its own transaction.
   * Used for best-effort actions or standalone audit writes.
   */
  async function append(input: {
    action: string;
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
    criticalityOverride?: 'critical' | 'best-effort';
  }): Promise<{ entryId: string; seq: number; hash: string; deduplicated: boolean }> {
    // Validate idempotency key early
    if (input.idempotencyKey) {
      const keyValidation = await import('./helpers.js').then(m => m.validateIdempotencyKey(input.idempotencyKey!));
      if (!keyValidation.valid) {
        throw new Error(`Invalid idempotency key: ${keyValidation.error}`);
      }
    }

    // Check idempotency key
    if (input.idempotencyKey) {
      const keyHash = require('node:crypto').createHash('sha256').update(input.idempotencyKey).digest('hex');
      const keyRef = db.collection('auditKeys').doc(keyHash);
      const keySnap = await keyRef.get();
      if (keySnap.exists) {
        const existing = keySnap.data();
        // Verify content hash matches
        // For now, just return deduplicated
        return {
          entryId: existing.entryId,
          seq: existing.seq || 0,
          hash: existing.contentHash || '',
          deduplicated: true,
        };
      }
    }

    // Build entry using prepareAuditEntry
    const { entryId, seq, hash, fullEntry, prevHash } = await prepareAuditEntry({
      action: input.action,
      scopeKey: input.scopeKey,
      actor: input.actor,
      target: input.target,
      before: input.before,
      after: input.after,
      reason: input.reason,
      traceId: input.traceId,
      requestId: input.requestId,
      clientIp: input.clientIp,
      userAgentFamily: input.userAgentFamily,
      idempotencyKey: input.idempotencyKey,
    });

    // Execute in transaction
    await db.runTransaction(async (tx) => {
      // Re-read chain head inside transaction
      const chainRef = db.collection('auditChains').doc(fullEntry.scopeKey);
      const chainSnap = await tx.get(chainRef);
      let seq = 1;
      let prevHash = null;

      if (chainSnap.exists) {
        const data = chainSnap.data()!;
        seq = data.seq + 1;
        prevHash = data.lastHash;
      }

      // Update entry with fresh seq/prevHash
      const entryId = generateEntryId(fullEntry.scopeKey, seq);
      const hashInput = require('./helpers.js').auditHashInput({
        ...fullEntry,
        id: entryId,
        seq,
        prevHash,
      }, prevHash);
      const hash = await require('./helpers.js').sha256(hashInput);

      // Check idempotency key inside transaction
      if (input.idempotencyKey) {
        const keyHash = require('node:crypto').createHash('sha256').update(input.idempotencyKey!).digest('hex');
        const keyRef = db.collection('auditKeys').doc(keyHash);
        const keySnap = await tx.get(keyRef);
        if (keySnap.exists) {
          return {
            entryId: keySnap.data()!.entryId,
            seq: keySnap.data()!.seq,
            hash: keySnap.data()!.contentHash,
            deduplicated: true,
          };
        }
        tx.set(keyRef, {
          entryId,
          scopeKey: fullEntry.scopeKey,
          contentHash: hash,
          createdAt: new Date(),
        });
      }

      // Write audit entry
      const entryRef = db.collection('auditLogs').doc(entryId);
      tx.create(entryRef, {
        ...fullEntry,
        id: entryId,
        seq,
        at: new Date(),
        prevHash,
        hash,
      });

      // Write chain head
      tx.set(db.collection('auditChains').doc(fullEntry.scopeKey), {
        scope: fullEntry.scopeKey,
        seq,
        lastHash: hash,
        updatedAt: new Date(),
        shard: 1,
      }, { merge: true });

      // Create checkpoint if interval reached
      if (seq % 500 === 0) {
        const checkpointRef = db.collection('auditCheckpoints').doc(`${fullEntry.scopeKey}-${seq}`);
        tx.set(checkpointRef, {
          scopeKey: fullEntry.scopeKey,
          fromSeq: seq - 499,
          toSeq: seq,
          headHash: hash,
          count: 500,
          createdAt: new Date(),
        });
      }
    });

    return { entryId, seq, hash, deduplicated: false };
  }

  /**
   * Prepares audit data for use within a caller's transaction.
   * Caller MUST call prepareAudit() BEFORE any business writes,
   * then call handle.commit(tx) AFTER business writes.
   */
  async function prepareAudit(input: {
    action: string;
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
    criticalityOverride?: 'critical' | 'best-effort';
  }): Promise<{
    entryId: string;
    seq: number;
    hash: string;
    entryData: Record<string, unknown>;
    scopeKey: string;
    commit: (tx: any) => Promise<{ entryId: string; seq: number; hash: string; deduplicated: boolean }>;
  }> {
    // Validate inputs
    if (input.idempotencyKey) {
      const keyValidation = require('./helpers.js').validateIdempotencyKey(input.idempotencyKey!);
      if (!keyValidation.valid) {
        throw new Error(`Invalid idempotency key: ${keyValidation.error}`);
      }
    }

    // Validate action
    const action = require('@sameface/shared/entities/audit').AuditActionSchema.parse(input.action);
    const meta = require('@sameface/shared/entities/audit').AUDIT_ACTION_META[action as string];

    if (meta.requiresReason && !input.reason) {
      throw new Error(`Action ${input.action} requires a reason`);
    }

    // Validate actor ref
    const actorRefValidation = require('./helpers.js').validateActorRef(input.actor.id);
    if (!actorRefValidation.valid) {
      throw new Error(`Invalid actor ref: ${actorRefValidation.error}`);
    }

    // Validate idempotency key
    if (input.idempotencyKey) {
      const keyValidation = require('./helpers.js').validateIdempotencyKey(input.idempotencyKey);
      if (!keyValidation.valid) {
        throw new Error(`Invalid idempotency key: ${keyValidation.error}`);
      }
    }

    // Truncate IP if provided
    const ipTruncated = input.clientIp ? require('./helpers.js').truncateIp(input.clientIp) : undefined;

    // Determine scope key
    const scopeKey = input.scopeKey || require('./helpers.js').getScopeKey({
      workspaceId: input.target.workspaceId,
      isPlatformAction: !input.target.workspaceId,
      actorId: input.actor.id,
      shardCount: 1, // TODO: config
    });

    // Get chain head (outside transaction - for seq estimation only)
    const chainHead = await getChainHead(scopeKey);
    const estimatedSeq = (chainHead?.seq ?? 0) + 1;

    // Build entry without hash (for caller to inspect if needed)
    const estimatedEntryId = require('./helpers.js').generateEntryId(scopeKey, estimatedSeq);
    const estimatedEntry: Record<string, unknown> = {
      id: estimatedEntryId,
      scopeKey,
      seq: estimatedSeq,
      at: new Date(),
      actor: {
        type: input.actor.type,
        id: input.actor.id,
        role: input.actor.role,
      },
      action: input.action,
      target: {
        type: input.target.type,
        id: input.target.id,
        workspaceId: input.target.workspaceId,
      },
      before: input.before ? require('./helpers.js').redactDiff(input.before, 'standard') : undefined,
      after: input.after ? require('./helpers.js').redactDiff(input.after, 'standard') : undefined,
      reason: input.reason,
      traceId: input.traceId,
      requestId: input.requestId,
      ipTruncated: input.clientIp ? require('./helpers.js').truncateIp(input.clientIp) : undefined,
      userAgentFamily: input.userAgentFamily,
      prevHash: chainHead?.hash ?? null,
      criticality: input.criticalityOverride ?? 'critical',
      schemaVersion: 1,
    };

    // We'll compute the actual hash inside the transaction when we have the real seq/prevHash
    // Return a handle that the caller will use to commit

    return {
      entryId: require('./helpers.js').generateEntryId(scopeKey, estimatedSeq),
      seq: estimatedSeq,
      hash: '', // Will be computed in commit
      entryData: {
        ...estimatedEntry,
        id: require('./helpers.js').generateEntryId(scopeKey, estimatedSeq),
        scopeKey,
        seq: estimatedSeq,
        at: new Date(),
        prevHash: null, // Will be set in commit
      },
      scopeKey,
      commit: async (tx: any) => {
        // Re-read chain head inside transaction
        const chainRef = db.collection('auditChains').doc(scopeKey);
        const chainSnap = await tx.get(chainRef);
        let seq = 1;
        let prevHash = null;

        if (chainSnap.exists) {
          const data = chainSnap.data()!;
          seq = data.seq + 1;
          prevHash = data.lastHash;
        }

        const entryId = require('./helpers.js').generateEntryId(scopeKey, seq);
        const entryWithoutHash = {
          ...estimatedEntry,
          id: entryId,
          seq,
          at: new Date(),
          prevHash,
        };

        // Check idempotency key inside transaction
        if (input.idempotencyKey) {
          const keyHash = require('node:crypto').createHash('sha256').update(input.idempotencyKey!).digest('hex');
          const keyRef = db.collection('auditKeys').doc(keyHash);
          const keySnap = await tx.get(keyRef);
          if (keySnap.exists) {
            return {
              entryId: keySnap.data()!.entryId,
              seq: keySnap.data()!.seq,
              hash: keySnap.data()!.contentHash,
              deduplicated: true,
            };
          }
          tx.set(db.collection('auditKeys').doc(keyHash), {
            key: keyHash,
            entryId,
            scopeKey,
            contentHash: 'pending', // Will be updated after hash computation
            grantedAt: new Date(),
          });
        }

        // Compute hash with actual seq/prevHash
        const hashInput = require('./helpers.js').auditHashInput({
          ...estimatedEntry,
          id: require('./helpers.js').generateEntryId(scopeKey, seq),
          seq,
          at: new Date(),
          prevHash,
        }, prevHash);
        const hash = await require('./helpers.js').sha256(
          JSON.stringify({
            ...estimatedEntry,
            id: require('./helpers.js').generateEntryId(scopeKey, seq),
            seq,
            at: new Date(),
            prevHash,
          }, Object.keys(estimatedEntry).sort()) + '|' + (prevHash ?? '')
        );

        // Write audit entry
        const entryRef = db.collection('auditLogs').doc(entryId);
        tx.create(entryRef, {
          ...estimatedEntry,
          id: entryId,
          seq,
          at: new Date(),
          prevHash,
          hash,
        });

        // Update idempotency key with actual hash
        if (input.idempotencyKey) {
          const keyHash = require('node:crypto').createHash('sha256').update(input.idempotencyKey!).digest('hex');
          tx.update(db.collection('auditKeys').doc(keyHash), {
            contentHash: hash,
          });
        }

        // Write chain head
        tx.set(db.collection('auditChains').doc(scopeKey), {
          scope: scopeKey,
          seq,
          lastHash: hash,
          updatedAt: new Date(),
          shard: 1,
        }, { merge: true });

        // Create checkpoint if interval reached
        if (seq % 500 === 0) {
          const checkpointRef = db.collection('auditCheckpoints').doc(`${scopeKey}-${seq}`);
          tx.set(checkpointRef, {
            scopeKey,
            fromSeq: seq - 499,
            toSeq: seq,
            headHash: hash,
            count: 500,
            createdAt: new Date(),
          });
        }

        return { entryId, seq, hash, deduplicated: false };
      },
    };
  }

  /**
   * Appends an audit entry using best-effort (async outbox).
   * Never throws; failures are logged and queued to outbox.
   */
  async function appendBestEffort(input: {
    action: string;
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
    criticalityOverride?: 'critical' | 'best-effort';
  }): Promise<{ queued: boolean }> {
    try {
      await append({
        ...input,
        criticalityOverride: 'best-effort',
      });
      return { queued: false };
    } catch (error) {
      // Queue to outbox
      const outboxId = generateId();
      const outboxRef = db.collection('auditOutbox').doc(outboxId);
      await outboxRef.set({
        id: outboxId,
        payload: input,
        attempts: 0,
        nextAttemptAt: new Date(),
        lastError: String(error),
        createdAt: new Date(),
      });
      logger.warn('Audit append failed, queued to outbox', { action: input.action, error: String(error) });
      return { queued: true };
    }
  }

  /**
   * Drains the outbox, processing pending items with exponential backoff.
   */
  async function drainOutbox(options: { limit?: number } = {}): Promise<{
    processed: number;
    failed: number;
    deadLettered: number;
  }> {
    const limit = options.limit ?? DEFAULT_CONFIG.outboxBatchSize;
    const outboxRef = db.collection('auditOutbox');
    const now = new Date();

    // Query pending items ready for retry
    const snapshot = await outboxRef
      .where('nextAttemptAt', '<=', new Date())
      .where('attempts', '<', 5)
      .orderBy('nextAttemptAt')
      .limit(100)
      .get();

    let processed = 0;
    let failed = 0;
    let deadLettered = 0;

    for (const doc of snapshot.docs) {
      const data = doc.data();
      try {
        await append({
          ...data.payload,
          criticalityOverride: 'best-effort',
        });
        await doc.ref.delete();
        processed++;
      } catch (error) {
        const attempts = (data.attempts || 0) + 1;
        if (attempts >= 5) {
          // Dead letter
          await doc.ref.update({
            attempts: 5,
            lastError: String(error),
            deadLettered: true,
            deadLetteredAt: new Date(),
          });
          deadLettered++;
        } else {
          // Schedule retry with exponential backoff + jitter
          const delay = Math.min(1000 * Math.pow(2, data.attempts), 300000) + Math.random() * 1000;
          await doc.ref.update({
            attempts: attempts,
            nextAttemptAt: new Date(Date.now() + delay),
            lastError: String(error),
          });
          failed++;
        }
      }
    }

    return { processed, failed, deadLettered };
  }

  return {
    append,
    prepareAudit,
    appendBestEffort,
    drainOutbox,
    getChainHead,
    verifyChain: require('./verification.js').verifyChain,
  };
}

export { createAuditWriter } from './writer.js';