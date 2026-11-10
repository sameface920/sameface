import { describe, it, expect } from 'vitest';
import {
  estimateCredits,
  isQuoteValid,
  QuoteSchema,
} from '../../src/domain/quote-helpers.js';
import {
  parseIdempotencyKey,
  idempotencyKeyForReserve,
  idempotencyKeyForCommit,
  idempotencyKeyForRelease,
  idempotencyKeyForStripe,
  idempotencyKeyForAdjust,
} from '../../src/domain/idempotency.js';

describe('Quote helpers', () => {
  it('estimates credits with base pricing', () => {
    const estimate = estimateCredits({
      sceneCount: 3,
      sceneDurations: [5, 10, 15],
      resolution: 720,
      styleId: 'comic',
      includeVoice: true,
    });

    expect(estimate.total).toBeGreaterThan(0);
    expect(estimate.breakdown.keyframes).toBe(6);
    expect(estimate.breakdown.clips).toBe(15);
    expect(estimate.breakdown.resolutionMultiplier).toBe(100);
    expect(estimate.breakdown.styleMultiplier).toBe(100);
  });

  it('applies resolution multipliers for 1080p and 4K', () => {
    const est1080 = estimateCredits({
      sceneCount: 2,
      sceneDurations: [10, 10],
      resolution: 1080,
      styleId: 'comic',
      includeVoice: false,
    });
    expect(est1080.breakdown.resolutionMultiplier).toBe(150);

    const est4k = estimateCredits({
      sceneCount: 2,
      sceneDurations: [10, 10],
      resolution: 2160,
      styleId: 'comic',
      includeVoice: false,
    });
    expect(est4k.breakdown.resolutionMultiplier).toBe(300);
  });

  it('applies premium style multipliers for toy_3d and watercolor', () => {
    const estToy = estimateCredits({
      sceneCount: 1,
      sceneDurations: [5],
      resolution: 720,
      styleId: 'toy_3d',
      includeVoice: false,
    });
    expect(estToy.breakdown.styleMultiplier).toBe(130);
  });

  it('checks quote validity against version and time', () => {
    const expiryDate = new Date(Date.now() + 60_000);
    const quote = QuoteSchema.parse({
      id: 'quo_1234567890abcdef',
      projectId: 'prj_1234567890abcdef',
      projectVersion: 2,
      total: 10,
      breakdown: {
        keyframes: 2,
        clips: 4,
        voice: 2,
        compose: 2,
        resolutionMultiplier: 100,
        styleMultiplier: 100,
        subtotalBeforeMultipliers: 10,
      },
      expiresAt: expiryDate,
      pricingVersion: 'v1',
    });

    const now = Date.now();
    expect(isQuoteValid(quote, 2, now)).toBe(true);
    expect(isQuoteValid(quote, 3, now)).toBe(false); // wrong project version
    expect(isQuoteValid(quote, 2, expiryDate.getTime() + 1000)).toBe(false); // expired
  });
});

describe('Idempotency helpers', () => {
  it('generates well-formed server keys', () => {
    expect(idempotencyKeyForReserve('j1')).toBe('reserve:j1');
    expect(idempotencyKeyForCommit('j1')).toBe('commit:j1');
    expect(idempotencyKeyForRelease('j1')).toBe('release:j1');
    expect(idempotencyKeyForStripe('evt_123')).toBe('stripe:evt_123');
    expect(idempotencyKeyForAdjust('aud_123')).toBe('adjust:aud_123');
  });

  it('parses valid server keys and rejects invalid formats', () => {
    expect(parseIdempotencyKey('reserve:job_123')).toEqual({
      type: 'reserve',
      ref: 'job_123',
    });
    expect(parseIdempotencyKey('stripe:evt_abc')).toEqual({
      type: 'stripe',
      ref: 'evt_abc',
    });

    // Invalid keys
    expect(parseIdempotencyKey('no_colon_key')).toBeNull();
    expect(parseIdempotencyKey('unknown_type:ref123')).toBeNull();
    expect(parseIdempotencyKey('reserve:')).toBeNull(); // empty ref
  });
});
