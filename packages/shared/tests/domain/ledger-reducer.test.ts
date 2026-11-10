import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { applyLedger, validateLedger } from '../../src/domain/ledger-reducer.js';
import type { LedgerEntryDoc } from '../../src/entities/ledger.js';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeEntry(
  overrides: Partial<LedgerEntryDoc> & Pick<LedgerEntryDoc, 'type' | 'amount' | 'idempotencyKey'>
): LedgerEntryDoc {
  return {
    id: 'entry-id-12345678' as LedgerEntryDoc['id'],
    workspaceId: 'workspace-id-123456' as LedgerEntryDoc['workspaceId'],
    type: overrides.type,
    amount: overrides.amount,
    jobId: overrides.jobId ?? null,
    stripeEventId: overrides.stripeEventId ?? null,
    idempotencyKey: overrides.idempotencyKey,
    actor: overrides.actor ?? { type: 'system', id: 'system' },
    balanceAfter: 0, // reducer doesn't use these
    reservedAfter: 0,
    createdAt: new Date('2024-01-01'),
    schemaVersion: 1,
  };
}


const JOB_ID = 'job-id-12345678' as LedgerEntryDoc['jobId'] & string;

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Ledger reducer', () => {
  describe('applyLedger', () => {
    it('grant increases balance', () => {
      const entries = [makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:initial' })];
      expect(applyLedger(entries)).toEqual({ balance: 100, reserved: 0 });
    });

    it('topup increases balance', () => {
      const entries = [makeEntry({ type: 'topup', amount: 500, idempotencyKey: 'stripe:evt_1' })];
      expect(applyLedger(entries)).toEqual({ balance: 500, reserved: 0 });
    });

    it('reserve increases reserved', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'reserve', amount: 20, idempotencyKey: 'reserve:job1', jobId: JOB_ID }),
      ];
      expect(applyLedger(entries)).toEqual({ balance: 100, reserved: 20 });
    });

    it('commit decreases both balance and reserved', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'reserve', amount: 20, idempotencyKey: 'reserve:job1', jobId: JOB_ID }),
        makeEntry({ type: 'commit', amount: 20, idempotencyKey: 'commit:job1', jobId: JOB_ID }),
      ];
      expect(applyLedger(entries)).toEqual({ balance: 80, reserved: 0 });
    });

    it('release decreases reserved only (balance unchanged)', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'reserve', amount: 20, idempotencyKey: 'reserve:job1', jobId: JOB_ID }),
        makeEntry({ type: 'release', amount: 20, idempotencyKey: 'release:job1', jobId: JOB_ID }),
      ];
      expect(applyLedger(entries)).toEqual({ balance: 100, reserved: 0 });
    });

    it('expire decreases balance', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'expire', amount: 30, idempotencyKey: 'expire:2024-01' }),
      ];
      expect(applyLedger(entries)).toEqual({ balance: 70, reserved: 0 });
    });

    it('applies initial state', () => {
      const entries = [makeEntry({ type: 'grant', amount: 50, idempotencyKey: 'grant:1' })];
      expect(applyLedger(entries, { balance: 100, reserved: 0 })).toEqual({
        balance: 150,
        reserved: 0,
      });
    });

    it('empty entries returns initial state', () => {
      expect(applyLedger([], { balance: 42, reserved: 5 })).toEqual({ balance: 42, reserved: 5 });
    });
  });

  describe('validateLedger', () => {
    it('valid sequence passes', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'reserve', amount: 20, idempotencyKey: 'reserve:job1', jobId: JOB_ID }),
        makeEntry({ type: 'commit', amount: 20, idempotencyKey: 'commit:job1', jobId: JOB_ID }),
      ];
      expect(validateLedger(entries).valid).toBe(true);
    });

    it('valid sequence passes without jobId (null jobId entries)', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'reserve', amount: 20, idempotencyKey: 'reserve:noj', jobId: null }),
        makeEntry({ type: 'release', amount: 10, idempotencyKey: 'release:noj', jobId: null }),
        makeEntry({ type: 'commit', amount: 10, idempotencyKey: 'commit:noj', jobId: null }),
      ];
      expect(validateLedger(entries).valid).toBe(true);
    });

    it('handles sparse array gracefully', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 50, idempotencyKey: 'grant:sparse' }),
        undefined as any,
      ];
      expect(validateLedger(entries).valid).toBe(true);
    });

    it('validates commit after partial release for same job', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'g:1' }),
        makeEntry({ type: 'reserve', amount: 50, idempotencyKey: 'res:1', jobId: JOB_ID }),
        makeEntry({ type: 'release', amount: 20, idempotencyKey: 'rel:1', jobId: JOB_ID }),
        makeEntry({ type: 'commit', amount: 30, idempotencyKey: 'com:1', jobId: JOB_ID }), // 30 <= 50 - 20
      ];
      expect(validateLedger(entries).valid).toBe(true);
    });



    it('detects duplicate idempotency key', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'grant:1' }), // duplicate
      ];
      const result = validateLedger(entries);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.code === 'duplicate_idempotency_key')).toBe(true);
    });

    it('detects negative balance', () => {
      const entries = [
        makeEntry({ type: 'expire', amount: 50, idempotencyKey: 'expire:1' }),
      ];
      const result = validateLedger(entries);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.code === 'negative_balance')).toBe(true);
    });

    it('detects multiple commits for same job', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 200, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'reserve', amount: 100, idempotencyKey: 'reserve:job1', jobId: JOB_ID }),
        makeEntry({ type: 'commit', amount: 50, idempotencyKey: 'commit:job1', jobId: JOB_ID }),
        makeEntry({ type: 'commit', amount: 50, idempotencyKey: 'commit:job1b', jobId: JOB_ID }),
      ];
      const result = validateLedger(entries);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.code === 'multiple_commit_for_job')).toBe(true);
    });

    it('detects multiple releases for same job', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 200, idempotencyKey: 'grant:1' }),
        makeEntry({ type: 'reserve', amount: 100, idempotencyKey: 'reserve:job1', jobId: JOB_ID }),
        makeEntry({ type: 'release', amount: 50, idempotencyKey: 'release:job1a', jobId: JOB_ID }),
        makeEntry({ type: 'release', amount: 50, idempotencyKey: 'release:job1b', jobId: JOB_ID }),
      ];
      const result = validateLedger(entries);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.code === 'multiple_release_for_job')).toBe(true);
    });

    it('handles adjust entry type in applyLedger', () => {
      const entries = [
        makeEntry({ type: 'adjust', amount: 15, idempotencyKey: 'adj:1' }),
      ];
      const state = applyLedger(entries, { balance: 10, reserved: 0 });
      expect(state.balance).toBe(25);
    });

    it('detects credits_overcommitted when commit exceeds reserved minus released', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 100, idempotencyKey: 'g:1' }),
        makeEntry({ type: 'reserve', amount: 30, idempotencyKey: 'res:1', jobId: JOB_ID }),
        makeEntry({ type: 'release', amount: 20, idempotencyKey: 'rel:1', jobId: JOB_ID }),
        makeEntry({ type: 'commit', amount: 25, idempotencyKey: 'com:1', jobId: JOB_ID }), // 25 > 30 - 20 = 10
      ];
      const result = validateLedger(entries);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.code === 'credits_overcommitted')).toBe(true);
    });

    it('detects negative_reserved when release occurs without prior reservation', () => {
      const entries = [
        makeEntry({ type: 'release', amount: 10, idempotencyKey: 'rel:1', jobId: JOB_ID }),
      ];
      const result = validateLedger(entries);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.code === 'negative_reserved')).toBe(true);
    });

    it('detects reserved_exceeds_balance when reserve exceeds available balance', () => {
      const entries = [
        makeEntry({ type: 'grant', amount: 20, idempotencyKey: 'g:1' }),
        makeEntry({ type: 'reserve', amount: 50, idempotencyKey: 'res:1', jobId: JOB_ID }),
      ];
      const result = validateLedger(entries);
      expect(result.valid).toBe(false);
      expect(result.errors.some((e) => e.code === 'reserved_exceeds_balance')).toBe(true);
    });
  });


  describe('property tests (fast-check)', () => {
    it('grant sequence always has non-negative balance', () => {
      fc.assert(
        fc.property(
          fc.array(fc.nat({ max: 10_000 }), { minLength: 1, maxLength: 20 }),
          (amounts) => {
            const entries = amounts.map((amount, i) =>
              makeEntry({ type: 'grant', amount, idempotencyKey: `grant:${i}` })
            );
            const { balance } = applyLedger(entries);
            return balance >= 0;
          }
        ),
        { numRuns: 200 }
      );
    });

    it('balanced reserve+release preserves original balance', () => {
      fc.assert(
        fc.property(
          fc.nat({ max: 10_000 }),
          fc.nat({ max: 1_000 }),
          (grantAmount, reserveAmount) => {
            if (reserveAmount > grantAmount) return true;
            const entries = [
              makeEntry({ type: 'grant', amount: grantAmount, idempotencyKey: 'grant:0' }),
              makeEntry({ type: 'reserve', amount: reserveAmount, idempotencyKey: 'reserve:job0', jobId: JOB_ID }),
              makeEntry({ type: 'release', amount: reserveAmount, idempotencyKey: 'release:job0', jobId: JOB_ID }),
            ];
            const { balance, reserved } = applyLedger(entries);
            return balance === grantAmount && reserved === 0;
          }
        ),
        { numRuns: 200 }
      );
    });
  });
});
