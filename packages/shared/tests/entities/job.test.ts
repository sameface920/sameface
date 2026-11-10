import { describe, it, expect } from 'vitest';
import { JobDocSchema } from '../../src/entities/job.js';

describe('JobDoc schema invariants', () => {
  const baseJob = {
    id: 'jobId1234567890ab',
    workspaceId: 'wsId1234567890ab',
    type: 'episode_render' as const,
    projectId: 'projId123456789',
    characterId: null,
    status: 'created' as const,
    steps: {},
    progress: 0,
    quoteId: null,
    creditsReserved: 0,
    creditsCommitted: 0,
    creditsReleased: 0,
    costEstimateMicros: 0,
    costActualMicros: 0,
    idempotencyKey: 'aaaa-bbbb-4000-8000-cccccccccccc',
    traceId: 'a'.repeat(32),
    lease: null,
    error: null,
    requestedBy: 'userId12345678901',
    createdAt: new Date(),
    updatedAt: new Date(),
    schemaVersion: 1,
  };

  it('accepts valid created job', () => {
    expect(() => JobDocSchema.parse(baseJob)).not.toThrow();
  });

  it('rejects terminal status (succeeded) without endedAt', () => {
    const bad = { ...baseJob, status: 'succeeded' as const };
    expect(() => JobDocSchema.parse(bad)).toThrow();
  });

  it('accepts succeeded with endedAt', () => {
    const good = {
      ...baseJob,
      status: 'succeeded' as const,
      endedAt: new Date(),
    };
    expect(() => JobDocSchema.parse(good)).not.toThrow();
  });

  it('rejects running without lease', () => {
    const bad = { ...baseJob, status: 'running' as const, lease: null };
    expect(() => JobDocSchema.parse(bad)).toThrow();
  });

  it('accepts running with lease', () => {
    const good = {
      ...baseJob,
      status: 'running' as const,
      lease: {
        workerId: 'worker-01-12345678',
        expiresAt: new Date(Date.now() + 30_000),
      },
    };
    expect(() => JobDocSchema.parse(good)).not.toThrow();
  });

  it('rejects succeeded with an error', () => {
    const bad = {
      ...baseJob,
      status: 'succeeded' as const,
      endedAt: new Date(),
      error: { code: 'unknown', retryable: false, messageKey: 'job.unknown' },
    };
    expect(() => JobDocSchema.parse(bad)).toThrow();
  });

  it('rejects failed without error', () => {
    const bad = {
      ...baseJob,
      status: 'failed' as const,
      endedAt: new Date(),
      error: null,
    };
    expect(() => JobDocSchema.parse(bad)).toThrow();
  });

  it('accepts failed with error', () => {
    const good = {
      ...baseJob,
      status: 'failed' as const,
      endedAt: new Date(),
      error: { code: 'provider_unavailable' as const, retryable: true, messageKey: 'job.provider_error' },
    };
    expect(() => JobDocSchema.parse(good)).not.toThrow();
  });

  it('rejects creditsCommitted + creditsReleased > creditsReserved', () => {
    const bad = {
      ...baseJob,
      creditsReserved: 10,
      creditsCommitted: 8,
      creditsReleased: 5, // 8+5=13 > 10
    };
    expect(() => JobDocSchema.parse(bad)).toThrow();
  });

  it('accepts creditsCommitted + creditsReleased = creditsReserved', () => {
    const good = {
      ...baseJob,
      status: 'succeeded' as const,
      endedAt: new Date(),
      creditsReserved: 10,
      creditsCommitted: 10,
      creditsReleased: 0,
    };
    expect(() => JobDocSchema.parse(good)).not.toThrow();
  });
});
