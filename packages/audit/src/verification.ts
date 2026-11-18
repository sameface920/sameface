/**
 * Audit Verification — Chain Verification & Checkpoints
 *
 * Read-only verification functions for audit chain integrity.
 */
import "server-only";
import { Firestore } from 'firebase-admin/firestore';
import { auditHashInput } from './helpers.js';

/**
 * Verifies the integrity of an audit chain for a given scope.
 *
 * @param db Firestore instance
 * @param scopeKey The scope key (workspaceId, 'platform', or 'platform-shard-N')
 * @param fromSeq Optional starting sequence (inclusive)
 * @param toSeq Optional ending sequence (inclusive)
 * @returns Verification report
 */
export async function verifyChain(db: any, options: {
  scopeKey: string;
  fromSeq?: number;
  toSeq?: number;
}): Promise<{
  ok: boolean;
  checked: number;
  firstBadSeq?: number;
  reason?: string;
  checkedEntries?: Array<{ seq: number; hash: string; valid: boolean }>;
}> {
  const { scopeKey, fromSeq = 1, toSeq } = options;

  // Get the chain head to know the expected end
  const chainRef = db.collection('auditChains').doc(scopeKey);
  const chainSnap = await chainRef.get();
  if (!chainSnap.exists) {
    return { ok: false, checked: 0, reason: 'Chain head not found' };
  }

  const chainData = chainSnap.data()!;
  const expectedSeq = chainData.seq;
  const expectedHash = chainData.lastHash;

  // Determine query range
  const startSeq = fromSeq;
  const endSeq = toSeq ?? expectedSeq;

  // Query entries in sequence order
  const logsRef = db.collection('auditLogs');
  let query = logsRef
    .where('scopeKey', '==', scopeKey)
    .where('seq', '>=', fromSeq)
    .orderBy('seq', 'asc');

  if (toSeq) {
    query = query.where('seq', '<=', toSeq);
  }

  const snapshot = await query.get();
  const entries = snapshot.docs.map(doc => doc.data());

  if (entries.length === 0) {
    return { ok: false, checked: 0, reason: 'No entries found for scope' };
  }

  // Verify chain
  let prevHash: string | null = null;
  let checked = 0;
  const checkedEntries: Array<{ seq: number; hash: string; valid: boolean }> = [];

  for (const entry of entries) {
    if (entry.seq < fromSeq) continue;
    if (toSeq && entry.seq > toSeq) break;

    // Check prevHash linkage
    if (entry.prevHash !== prevHash) {
      return {
        ok: false,
        checked,
        firstBadSeq: entry.seq,
        reason: `prevHash mismatch at seq ${entry.seq}: expected ${prevHash}, got ${entry.prevHash}`,
      };
    }

    // Recompute hash
    const { hash, ...rest } = entry;
    const { auditHashInput } = await import('../packages/audit/src/helpers.js');
    const expectedHash = await import('./helpers.js').then(m => m.sha256(auditHashInput(rest, prevHash)));

    if (entry.hash !== expectedHash) {
      return {
        ok: false,
        checked,
        firstBadSeq: entry.seq,
        reason: `Hash mismatch at seq ${entry.seq}: expected ${expectedHash}, got ${entry.hash}`,
      };
    }

    checked++;
    checkedEntries.push({ seq: entry.seq, hash: entry.hash, valid: true });
    prevHash = entry.hash;
  }

  // Verify chain head matches
  const lastEntry = entries[entries.length - 1];
  if (lastEntry.hash !== expectedHash) {
    return {
      ok: false,
      checked,
      firstBadSeq: lastEntry.seq,
      reason: `Chain head hash mismatch: expected ${expectedHash}, got ${lastEntry.hash}`,
    };
  }

  if (lastEntry.seq !== expectedSeq) {
    return {
      ok: false,
      checked,
      firstBadSeq: lastEntry.seq,
      reason: `Sequence mismatch: chain head seq ${expectedSeq}, last entry seq ${lastEntry.seq}`,
    };
  }

  return { ok: true, checked, checkedEntries };
}

/**
 * Creates a checkpoint for a scope.
 * Called by the writer every N entries (configurable).
 */
export async function createCheckpoint(db: any, options: {
  scopeKey: string;
}): Promise<{ checkpointId: string; headHash: string; count: number }> {
  const { scopeKey } = options;

  // Get the chain head
  const chainRef = db.collection('auditChains').doc(scopeKey);
  const chainSnap = await chainRef.get();
  if (!chainSnap.exists) {
    throw new Error(`Chain head not found for scope ${scopeKey}`);
  }

  const chainData = chainSnap.data()!;
  const seq = chainData.seq;
  const headHash = chainData.lastHash;

  // Create checkpoint document
  const checkpointId = `${scopeKey}-${seq}`;
  const checkpointRef = db.collection('auditCheckpoints').doc(checkpointId);

  await db.collection('auditCheckpoints').doc(checkpointId).set({
    scopeKey,
    fromSeq: seq - 499 > 0 ? seq - 499 : 1,
    toSeq: seq,
    headHash: chainData.lastHash,
    count: 500, // TODO: configurable
    createdAt: new Date(),
  });

  return { checkpointId, headHash: chainData.lastHash, count: 500 };
}

/**
 * Verifies a chain using checkpoints for faster incremental verification.
 * Checks from the last checkpoint to the current head.
 */
export async function verifyChainIncremental(db: any, options: {
  scopeKey: string;
}): Promise<{ ok: boolean; checked: number; firstBadSeq?: number; reason?: string }> {
  const { scopeKey } = options;

  // Get latest checkpoint
  const checkpointsRef = db.collection('auditCheckpoints')
    .where('scopeKey', '==', scopeKey)
    .orderBy('seq', 'desc')
    .limit(1);

  const checkpointSnap = await db.collection('auditCheckpoints')
    .where('scopeKey', '==', scopeKey)
    .orderBy('toSeq', 'desc')
    .limit(1)
    .get();

  if (checkpointSnap.empty) {
    // No checkpoint, verify full chain
    return verifyChain(db, { scopeKey });
  }

  const checkpoint = checkpointSnap.docs[0].data();
  const fromSeq = checkpoint.toSeq + 1;

  return verifyChain(db, { scopeKey, fromSeq });
}

/**
 * Verifies all scopes (for nightly job).
 */
export async function verifyAllChains(db: any): Promise<{
  totalScopes: number;
  passed: number;
  failed: number;
  results: Array<{ scopeKey: string; ok: boolean; reason?: string }>;
}> {
  // Get all unique scopeKeys from auditChains
  const chainsSnap = await db.collection('auditChains').get();
  const scopes = chainsSnap.docs.map(doc => doc.id);

  const results = [];
  let passed = 0;
  let failed = 0;

  for (const scopeKey of scopes) {
    const result = await verifyChain(db, { scopeKey });
    results.push({ scopeKey, ok: result.ok, reason: result.reason });
    if (result.ok) passed++;
    else failed++;
  }

  return {
    totalScopes: scopes.length,
    passed,
    failed,
    results,
  };
}

/**
 * Verifies a single scope's chain from a given sequence to the head.
 * Used by nightly job for incremental verification.
 */
export async function verifyScopeFromCheckpoint(db: any, scopeKey: string): Promise<{
  ok: boolean;
  checked: number;
  firstBadSeq?: number;
  reason?: string;
}> {
  // Get latest checkpoint
  const checkpointsRef = db.collection('auditCheckpoints')
    .where('scopeKey', '==', scopeKey)
    .orderBy('toSeq', 'desc')
    .limit(1);

  const checkpointSnap = await checkpointsRef.get();

  let fromSeq = 1;
  if (!checkpointSnap.empty) {
    const checkpoint = checkpointSnap.docs[0].data();
    fromSeq = checkpoint.toSeq + 1;
  }

  return verifyChain(db, { scopeKey, fromSeq });
}