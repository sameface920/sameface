import { describe, it, expect } from 'vitest';
import { LedgerEntryDocSchema } from '../../src/entities/ledger.js';

describe('LedgerEntryDocSchema', () => {
  const baseEntry = {
    id: 'led_1234567890abcdef',
    workspaceId: 'ws_1234567890abcdef',
    type: 'grant' as const,
    amount: 100,
    jobId: null,
    stripeEventId: null,
    idempotencyKey: 'idemp_1234567890',
    actor: { type: 'system' as const, id: 'sys_1' },
    balanceAfter: 100,
    reservedAfter: 0,
    createdAt: new Date(),
    schemaVersion: 1,
  };

  it('accepts valid grant entry', () => {
    expect(() => LedgerEntryDocSchema.parse(baseEntry)).not.toThrow();
  });

  it('requires jobId for reserve, commit, release', () => {
    const reserveNoJob = { ...baseEntry, type: 'reserve' as const, jobId: null };
    expect(() => LedgerEntryDocSchema.parse(reserveNoJob)).toThrow();

    const reserveWithJob = {
      ...baseEntry,
      type: 'reserve' as const,
      jobId: 'job_1234567890abcdef',
    };
    expect(() => LedgerEntryDocSchema.parse(reserveWithJob)).not.toThrow();
  });

  it('requires reason for adjust, refund, expire', () => {
    const adjustNoReason = {
      ...baseEntry,
      type: 'adjust' as const,
      actor: { type: 'admin' as const, id: 'adm_1' },
    };
    expect(() => LedgerEntryDocSchema.parse(adjustNoReason)).toThrow();

    const adjustShortReason = {
      ...baseEntry,
      type: 'adjust' as const,
      reason: 'too short',
      actor: { type: 'admin' as const, id: 'adm_1' },
    };
    expect(() => LedgerEntryDocSchema.parse(adjustShortReason)).toThrow();

    const adjustValid = {
      ...baseEntry,
      type: 'adjust' as const,
      reason: 'Compensation for system outage on Tuesday',
      actor: { type: 'admin' as const, id: 'adm_1' },
    };
    expect(() => LedgerEntryDocSchema.parse(adjustValid)).not.toThrow();
  });

  it('requires admin actor for adjust', () => {
    const adjustUserActor = {
      ...baseEntry,
      type: 'adjust' as const,
      reason: 'Compensation for system outage on Tuesday',
      actor: { type: 'user' as const, id: 'usr_1' },
    };
    expect(() => LedgerEntryDocSchema.parse(adjustUserActor)).toThrow();
  });

  it('validates topup requirements', () => {
    const topupWebhookNoStripe = {
      ...baseEntry,
      type: 'topup' as const,
      actor: { type: 'webhook' as const, id: 'stripe' },
      stripeEventId: null,
    };
    expect(() => LedgerEntryDocSchema.parse(topupWebhookNoStripe)).toThrow();

    const topupWebhookWithStripe = {
      ...baseEntry,
      type: 'topup' as const,
      actor: { type: 'webhook' as const, id: 'stripe' },
      stripeEventId: 'evt_1234567890',
    };
    expect(() => LedgerEntryDocSchema.parse(topupWebhookWithStripe)).not.toThrow();
  });
});
