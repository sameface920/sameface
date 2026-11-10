/**
 * Ledger reducer.
 *
 * applyLedger(entries): computes {balance, reserved} from an ordered sequence.
 * validateLedger(entries): checks all invariants.
 *
 * Sign conventions (by type):
 *   grant, topup, release, adjust(+), refund  → balance += amount
 *   reserve                                    → reserved += amount
 *   commit                                     → reserved -= amount, balance -= amount
 *   release (from reserve)                     → reserved -= amount, balance unchanged
 *   expire                                     → balance -= amount
 *
 * Invariants checked by validateLedger:
 *   1. Idempotency key uniqueness
 *   2. balance >= 0 at every step
 *   3. reserved >= 0 at every step
 *   4. reserved <= balance at every step
 *   5. commit + release never exceed reserved for the same jobId
 *   6. Each jobId has at most one commit and at most one release
 */
import type { LedgerEntryDoc } from '../entities/ledger.js';
import type { LedgerType } from '../enums/statuses.js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface LedgerState {
  balance: number;
  reserved: number;
}

export type LedgerValidationError =
  | 'duplicate_idempotency_key'
  | 'negative_balance'
  | 'negative_reserved'
  | 'reserved_exceeds_balance'
  | 'credits_overcommitted'
  | 'multiple_commit_for_job'
  | 'multiple_release_for_job';

export interface LedgerValidationResult {
  valid: boolean;
  errors: Array<{ entryIndex: number; code: LedgerValidationError }>;
}

// ---------------------------------------------------------------------------
// applyLedger — the pure reducer
// ---------------------------------------------------------------------------

/**
 * Applies a sequence of ledger entries to an initial state.
 * Does NOT validate invariants — call validateLedger for that.
 */
export function applyLedger(
  entries: ReadonlyArray<LedgerEntryDoc>,
  initial: LedgerState = { balance: 0, reserved: 0 }
): LedgerState {
  let { balance, reserved } = initial;

  for (const entry of entries) {
    switch (entry.type as LedgerType) {
      case 'grant':
      case 'topup':
      case 'refund':
        balance += entry.amount;
        break;

      case 'adjust':
        // adjust can be positive or negative (server ensures sign correctness)
        // amount is always positive; type direction is determined by business logic
        // For the reducer, adjust adds to balance (server records negative as separate type)
        balance += entry.amount;
        break;

      case 'expire':
        balance -= entry.amount;
        break;

      case 'reserve':
        reserved += entry.amount;
        break;

      case 'commit':
        // Commit: consume from reserved AND balance
        reserved -= entry.amount;
        balance -= entry.amount;
        break;

      case 'release':
        // Release: return unused reservation from reserved (balance unchanged)
        reserved -= entry.amount;
        break;
    }
  }

  return { balance, reserved };
}

// ---------------------------------------------------------------------------
// validateLedger — checks all invariants
// ---------------------------------------------------------------------------

export function validateLedger(
  entries: ReadonlyArray<LedgerEntryDoc>
): LedgerValidationResult {
  const errors: Array<{ entryIndex: number; code: LedgerValidationError }> = [];
  const seenIdempotencyKeys = new Set<string>();
  const jobCommits = new Map<string, number>(); // jobId → count of commits
  const jobReleases = new Map<string, number>(); // jobId → count of releases
  const jobReleasedAmounts = new Map<string, number>(); // jobId → total released amount
  const jobReservations = new Map<string, number>(); // jobId → total reserved

  let balance = 0;
  let reserved = 0;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry === undefined) continue;

    // 1. Idempotency key uniqueness
    if (seenIdempotencyKeys.has(entry.idempotencyKey)) {
      errors.push({ entryIndex: i, code: 'duplicate_idempotency_key' });
    }
    seenIdempotencyKeys.add(entry.idempotencyKey);

    // Apply the entry
    const type = entry.type as LedgerType;
    switch (type) {
      case 'grant':
      case 'topup':
      case 'refund':
      case 'adjust':
        balance += entry.amount;
        break;
      case 'expire':
        balance -= entry.amount;
        break;
      case 'reserve':
        reserved += entry.amount;
        if (entry.jobId) {
          jobReservations.set(
            entry.jobId,
            (jobReservations.get(entry.jobId) ?? 0) + entry.amount
          );
        }
        break;
      case 'commit':
        reserved -= entry.amount;
        balance -= entry.amount;
        if (entry.jobId) {
          const prev = jobCommits.get(entry.jobId) ?? 0;
          if (prev >= 1) {
            errors.push({ entryIndex: i, code: 'multiple_commit_for_job' });
          }
          jobCommits.set(entry.jobId, prev + 1);
          // Check commit <= reserved for this job
          const jobRes = jobReservations.get(entry.jobId) ?? 0;
          const jobRel = (jobReleasedAmounts.get(entry.jobId) ?? 0);
          if (entry.amount > jobRes - jobRel) {
            errors.push({ entryIndex: i, code: 'credits_overcommitted' });
          }
        }
        break;
      case 'release':
        reserved -= entry.amount;
        if (entry.jobId) {
          const prev = jobReleases.get(entry.jobId) ?? 0;
          if (prev >= 1) {
            errors.push({ entryIndex: i, code: 'multiple_release_for_job' });
          }
          jobReleases.set(entry.jobId, prev + 1);
          jobReleasedAmounts.set(
            entry.jobId,
            (jobReleasedAmounts.get(entry.jobId) ?? 0) + entry.amount
          );
        }
        break;
    }


    // 2. Non-negative balance
    if (balance < 0) {
      errors.push({ entryIndex: i, code: 'negative_balance' });
    }
    // 3. Non-negative reserved
    if (reserved < 0) {
      errors.push({ entryIndex: i, code: 'negative_reserved' });
    }
    // 4. reserved <= balance
    if (reserved > balance) {
      errors.push({ entryIndex: i, code: 'reserved_exceeds_balance' });
    }
  }

  return { valid: errors.length === 0, errors };
}
