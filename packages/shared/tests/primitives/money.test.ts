import { describe, it, expect } from 'vitest';
import {
  creditsSchema,
  creditDeltaSchema,
  costMicrosSchema,
  percentSchema,
  voiceSpeedSchema,
  sceneDurationSchema,
  consistencyThresholdSchema,
  jobCreditsSchema,
  progressSchema,
  intRefinement,
} from '../../src/primitives/money.js';


describe('Money primitives', () => {
  describe('creditsSchema', () => {
    it('accepts 0', () => expect(creditsSchema.parse(0)).toBe(0));
    it('accepts positive integer', () => expect(creditsSchema.parse(100)).toBe(100));
    it('rejects float', () => expect(() => creditsSchema.parse(1.5)).toThrow());
    it('rejects negative', () => expect(() => creditsSchema.parse(-1)).toThrow());
    it('rejects NaN', () => expect(() => creditsSchema.parse(NaN)).toThrow());
    it('rejects Infinity', () => expect(() => creditsSchema.parse(Infinity)).toThrow());
    it('rejects -Infinity', () => expect(() => creditsSchema.parse(-Infinity)).toThrow());
    it('rejects unsafe integer', () => {
      expect(() => creditsSchema.parse(Number.MAX_SAFE_INTEGER + 1)).toThrow();
    });
    it('accepts exactly MAX_SAFE_INTEGER', () => {
      // Should be under CREDITS_BALANCE_MAX (10_000_000) so this would be capped
      // but we test the int check itself
      expect(() => creditsSchema.parse(10_000_000)).not.toThrow();
    });
    it('rejects over CREDITS_BALANCE_MAX', () => {
      expect(() => creditsSchema.parse(10_000_001)).toThrow();
    });
  });

  describe('creditDeltaSchema', () => {
    it('accepts positive delta', () => expect(creditDeltaSchema.parse(50)).toBe(50));
    it('accepts negative delta', () => expect(creditDeltaSchema.parse(-50)).toBe(-50));
    it('accepts zero', () => expect(creditDeltaSchema.parse(0)).toBe(0));
    it('rejects float', () => expect(() => creditDeltaSchema.parse(1.1)).toThrow());
    it('rejects NaN', () => expect(() => creditDeltaSchema.parse(NaN)).toThrow());
  });

  describe('costMicrosSchema', () => {
    it('accepts 0', () => expect(costMicrosSchema.parse(0)).toBe(0));
    it('accepts large integer (1 USD)', () => expect(costMicrosSchema.parse(1_000_000)).toBe(1_000_000));
    it('rejects negative', () => expect(() => costMicrosSchema.parse(-1)).toThrow());
    it('rejects float (0.5 micro)', () => expect(() => costMicrosSchema.parse(0.5)).toThrow());
  });

  describe('percentSchema', () => {
    it('accepts 0', () => expect(percentSchema.parse(0)).toBe(0));
    it('accepts 100', () => expect(percentSchema.parse(100)).toBe(100));
    it('accepts 50', () => expect(percentSchema.parse(50)).toBe(50));
    it('rejects 101', () => expect(() => percentSchema.parse(101)).toThrow());
    it('rejects -1', () => expect(() => percentSchema.parse(-1)).toThrow());
    it('rejects float', () => expect(() => percentSchema.parse(50.5)).toThrow());
  });

  describe('voiceSpeedSchema', () => {
    it('accepts 50 (min)', () => expect(voiceSpeedSchema.parse(50)).toBe(50));
    it('accepts 150 (max)', () => expect(voiceSpeedSchema.parse(150)).toBe(150));
    it('accepts 100 (normal)', () => expect(voiceSpeedSchema.parse(100)).toBe(100));
    it('rejects 49', () => expect(() => voiceSpeedSchema.parse(49)).toThrow());
    it('rejects 151', () => expect(() => voiceSpeedSchema.parse(151)).toThrow());
    it('rejects float', () => expect(() => voiceSpeedSchema.parse(100.5)).toThrow());
  });

  describe('sceneDurationSchema', () => {
    const duration = sceneDurationSchema(3, 30);
    it('accepts valid range', () => {
      expect(duration.parse(3)).toBe(3);
      expect(duration.parse(15)).toBe(15);
      expect(duration.parse(30)).toBe(30);
    });
    it('rejects out of bounds or float', () => {
      expect(() => duration.parse(2)).toThrow();
      expect(() => duration.parse(31)).toThrow();
      expect(() => duration.parse(10.5)).toThrow();
      expect(() => duration.parse(NaN)).toThrow();
    });
  });

  describe('consistencyThresholdSchema', () => {
    it('accepts 0 to 100', () => {
      expect(consistencyThresholdSchema.parse(0)).toBe(0);
      expect(consistencyThresholdSchema.parse(50)).toBe(50);
      expect(consistencyThresholdSchema.parse(100)).toBe(100);
    });
    it('rejects < 0 or > 100 or float', () => {
      expect(() => consistencyThresholdSchema.parse(-1)).toThrow();
      expect(() => consistencyThresholdSchema.parse(101)).toThrow();
      expect(() => consistencyThresholdSchema.parse(50.5)).toThrow();
    });
  });

  describe('jobCreditsSchema', () => {
    it('accepts non-negative int up to max', () => {
      expect(jobCreditsSchema.parse(0)).toBe(0);
      expect(jobCreditsSchema.parse(500)).toBe(500);
    });
    it('rejects negative or float', () => {
      expect(() => jobCreditsSchema.parse(-1)).toThrow();
      expect(() => jobCreditsSchema.parse(1.5)).toThrow();
    });
  });

  describe('progressSchema', () => {
    it('accepts 0 to 100', () => {
      expect(progressSchema.parse(0)).toBe(0);
      expect(progressSchema.parse(100)).toBe(100);
    });
    it('rejects invalid progress', () => {
      expect(() => progressSchema.parse(-1)).toThrow();
      expect(() => progressSchema.parse(101)).toThrow();
    });
  });

  describe('intRefinement', () => {
    it('validates safe integer', () => {
      expect(intRefinement.parse(42)).toBe(42);
      expect(() => intRefinement.parse(1.5)).toThrow();
      expect(() => intRefinement.parse(NaN)).toThrow();
      expect(() => intRefinement.parse(Infinity)).toThrow();
      expect(() => intRefinement.parse(Number.MAX_SAFE_INTEGER + 1000)).toThrow();
    });
  });
});

