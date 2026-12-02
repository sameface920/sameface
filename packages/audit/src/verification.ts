import "server-only";

import { createHash } from "node:crypto";
import type { Firestore } from "firebase-admin/firestore";
import { auditHashInput } from "./helpers.js";

export interface ChainVerificationResult {
  ok: boolean;
  checked: number;
  firstBadSeq?: number;
  reason?: string;
  checkedEntries?: Array<{ seq: number; hash: string; valid: boolean }>;
}

function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** Verifies every entry from genesis through the recorded chain head. */
export async function verifyChain(
  db: Firestore,
  options: { scopeKey: string; fromSeq?: number; toSeq?: number }
): Promise<ChainVerificationResult> {
  const { scopeKey, fromSeq = 1, toSeq } = options;
  const chainSnap = await db.collection("auditChains").doc(scopeKey).get();
  if (!chainSnap.exists) {
    return { ok: false, checked: 0, reason: "Chain head not found" };
  }

  const head = chainSnap.data();
  if (!head || !Number.isInteger(head.seq) || typeof head.lastHash !== "string") {
    return { ok: false, checked: 0, reason: "Chain head is malformed" };
  }

  const snapshot = await db
    .collection("auditLogs")
    .where("scopeKey", "==", scopeKey)
    .orderBy("seq", "asc")
    .get();

  const entries = snapshot.docs.map((doc) => doc.data());
  if (entries.length === 0) {
    return { ok: false, checked: 0, reason: "No entries found for scope" };
  }

  let previousHash: string | null = null;
  let expectedSeq = 1;
  const checkedEntries: Array<{ seq: number; hash: string; valid: boolean }> = [];

  for (const entry of entries) {
    const seq = Number(entry.seq);
    if (seq !== expectedSeq) {
      return {
        ok: false,
        checked: checkedEntries.length,
        firstBadSeq: seq,
        reason: `Sequence gap: expected ${expectedSeq}, found ${seq}`,
      };
    }
    if (entry.prevHash !== previousHash) {
      return {
        ok: false,
        checked: checkedEntries.length,
        firstBadSeq: seq,
        reason: `Previous hash mismatch at sequence ${seq}`,
      };
    }

    const { hash, ...entryWithoutHash } = entry;
    const storedAt = entryWithoutHash.at as Date | { toDate?: () => Date };
    const normalizedAt =
      storedAt instanceof Date
        ? storedAt
        : typeof storedAt?.toDate === "function"
          ? storedAt.toDate()
          : storedAt;
    const expectedHash = sha256(
      auditHashInput({ ...entryWithoutHash, at: normalizedAt }, previousHash)
    );
    if (hash !== expectedHash) {
      return {
        ok: false,
        checked: checkedEntries.length,
        firstBadSeq: seq,
        reason: `Hash mismatch at sequence ${seq}`,
      };
    }

    checkedEntries.push({ seq, hash: String(hash), valid: true });
    previousHash = String(hash);
    expectedSeq++;
  }

  const last = entries[entries.length - 1]!;
  if (last.seq !== head.seq || last.hash !== head.lastHash) {
    return {
      ok: false,
      checked: checkedEntries.length,
      firstBadSeq: Number(last.seq),
      reason: "Stored chain head does not match the final audit entry",
    };
  }

  const selected = checkedEntries.filter(
    (entry) => entry.seq >= fromSeq && (toSeq === undefined || entry.seq <= toSeq)
  );
  return { ok: true, checked: selected.length, checkedEntries: selected };
}

export async function verifyChainIncremental(
  db: Firestore,
  options: { scopeKey: string }
): Promise<ChainVerificationResult> {
  // Full verification is deliberately used until checkpoints have an independently
  // verifiable anchor hash. Skipping the prefix would otherwise trust unverified data.
  return verifyChain(db, options);
}

export async function verifyAllChains(db: Firestore): Promise<{
  totalScopes: number;
  passed: number;
  failed: number;
  results: Array<{ scopeKey: string; ok: boolean; reason?: string }>;
}> {
  const snapshot = await db.collection("auditChains").get();
  const results = [];
  let passed = 0;
  let failed = 0;

  for (const doc of snapshot.docs) {
    const result = await verifyChain(db, { scopeKey: doc.id });
    results.push({ scopeKey: doc.id, ok: result.ok, reason: result.reason });
    if (result.ok) passed++;
    else failed++;
  }

  return { totalScopes: snapshot.size, passed, failed, results };
}

export async function verifyScopeFromCheckpoint(
  db: Firestore,
  scopeKey: string
): Promise<ChainVerificationResult> {
  return verifyChain(db, { scopeKey });
}
