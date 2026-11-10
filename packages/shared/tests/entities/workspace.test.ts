import { describe, it, expect } from 'vitest';
import {
  WorkspaceDocSchema,
  WorkspaceCreditsSchema,
  WorkspaceCreateInputSchema,
  WorkspaceUpdateInputSchema,
  WorkspacePublicSchema,
  defaultLimitsForPlan,
} from '../../src/entities/workspace.js';

describe('Workspace entity', () => {
  const validWorkspace = {
    id: 'ws_1234567890abcdef',
    name: 'My Workspace',
    ownerUid: 'usr_1234567890abcdef',
    plan: 'free' as const,
    credits: {
      balance: 100,
      reserved: 20,
      monthlyAllowance: 100,
      resetAt: new Date(),
    },
    billing: {
      status: 'active' as const,
      cancelAtPeriodEnd: false,
    },
    limits: {
      maxConcurrentJobs: 1,
      maxResolution: 720,
      watermark: true,
      maxCharacters: 5,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    schemaVersion: 1,
  };

  it('accepts valid workspace document', () => {
    expect(() => WorkspaceDocSchema.parse(validWorkspace)).not.toThrow();
  });

  it('rejects credits where reserved > balance', () => {
    expect(() =>
      WorkspaceCreditsSchema.parse({
        balance: 10,
        reserved: 50,
        monthlyAllowance: 100,
        resetAt: new Date(),
      })
    ).toThrow();
  });

  it('accepts valid create input with defaults', () => {
    const input = WorkspaceCreateInputSchema.parse({
      name: 'New Team',
      ownerUid: 'usr_1234567890abcdef',
    });
    expect(input.plan).toBe('free');
  });

  it('accepts update input with name only', () => {
    const updated = WorkspaceUpdateInputSchema.parse({ name: 'Updated Name' });
    expect(updated.name).toBe('Updated Name');
  });

  it('strips private data in WorkspacePublicSchema', () => {
    const parsed = WorkspacePublicSchema.parse(validWorkspace);
    expect(parsed).not.toHaveProperty('credits');
    expect(parsed).not.toHaveProperty('billing');
    expect(parsed).not.toHaveProperty('limits');
    expect(parsed.name).toBe('My Workspace');
  });

  it('returns appropriate limits across plan tiers', () => {
    const freeLimits = defaultLimitsForPlan('free');
    expect(freeLimits.watermark).toBe(true);

    const proLimits = defaultLimitsForPlan('pro');
    expect(proLimits.watermark).toBe(false);
    expect(proLimits.maxConcurrentJobs).toBeGreaterThanOrEqual(freeLimits.maxConcurrentJobs);
  });

  it('returns default limits for unknown plan fallback', () => {
    const limits = defaultLimitsForPlan('unknown_tier' as any);
    expect(limits.maxConcurrentJobs).toBe(1);
    expect(limits.maxResolution).toBe(480);
  });
});

