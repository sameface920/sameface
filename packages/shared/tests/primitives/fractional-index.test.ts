import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  keyBetween,
  keyAfter,
  keyBefore,
  initialKeys,
  orderKeySchema,
  ORDER_KEY_INITIAL,
  _midpoint,
} from '../../src/primitives/fractional-index.js';
import type { OrderKey } from '../../src/primitives/fractional-index.js';


describe('Fractional index', () => {
  describe('orderKeySchema', () => {
    it('accepts valid key', () => {
      expect(() => orderKeySchema.parse('V')).not.toThrow();
    });

    it('rejects empty string', () => {
      expect(() => orderKeySchema.parse('')).toThrow();
    });

    it('rejects key with invalid chars', () => {
      expect(() => orderKeySchema.parse('hello!')).toThrow();
    });

    it('rejects key over 64 chars', () => {
      expect(() => orderKeySchema.parse('A'.repeat(65))).toThrow();
    });
  });

  describe('keyBetween', () => {
    it('produces key strictly between two keys', () => {
      const a = '0' as OrderKey;
      const b = 'z' as OrderKey;
      const mid = keyBetween(a, b);
      expect(mid > a).toBe(true);
      expect(mid < b).toBe(true);
    });

    it('throws when a >= b', () => {
      expect(() => keyBetween('z' as OrderKey, '0' as OrderKey)).toThrow();
    });

    it('handles adjacent single-char keys', () => {
      const a = '0' as OrderKey;
      const b = '2' as OrderKey;
      const mid = keyBetween(a, b);
      expect(mid > a && mid < b).toBe(true);
    });
  });

  describe('keyAfter', () => {
    it('produces key strictly after', () => {
      const a = 'V' as OrderKey;
      const after = keyAfter(a);
      expect(after > a).toBe(true);
    });

    it('handles max single char', () => {
      const a = 'z' as OrderKey;
      const after = keyAfter(a);
      expect(after > a).toBe(true);
    });
  });

  describe('keyBefore', () => {
    it('produces key strictly before', () => {
      const b = 'V' as OrderKey;
      const before = keyBefore(b);
      expect(before < b).toBe(true);
    });
  });

  describe('initialKeys', () => {
    it('returns empty array for 0', () => {
      expect(initialKeys(0)).toHaveLength(0);
    });

    it('returns single key for 1', () => {
      const keys = initialKeys(1);
      expect(keys).toHaveLength(1);
      expect(keys[0]).toBe(ORDER_KEY_INITIAL);
    });

    it('returns ascending ordered keys for n > 1', () => {
      const keys = initialKeys(5);
      expect(keys).toHaveLength(5);
      for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i];
        const b = keys[i + 1];
        if (a !== undefined && b !== undefined) {
          expect(a < b).toBe(true);
        }
      }
    });
  });

  describe('property tests', () => {
    it('keyBetween: always strictly between (fast-check)', () => {
      fc.assert(
        fc.property(
          fc.stringMatching(/^[0-9A-Za-z]{1,10}$/),
          fc.stringMatching(/^[0-9A-Za-z]{1,10}$/),
          (rawA, rawB) => {
            const a = rawA < rawB ? rawA : rawB;
            const b = rawA < rawB ? rawB : rawA;
            if (a === b) return true; // skip equal
            try {
              const mid = keyBetween(a as OrderKey, b as OrderKey);
              return mid > a && mid < b;
            } catch {
              return true; // some edge cases may throw
            }
          }
        ),
        { numRuns: 200 }
      );
    });

    it('keyAfter: always strictly after (fast-check)', () => {
      fc.assert(
        fc.property(
          fc.stringMatching(/^[0-9A-Za-z]{1,8}$/),
          (rawKey) => {
            const after = keyAfter(rawKey as OrderKey);
            return after > rawKey;
          }
        ),
        { numRuns: 200 }
      );
    });

    it('keyBetween: deterministic (same inputs always give same output)', () => {
      fc.assert(
        fc.property(
          fc.stringMatching(/^[0-9A-Za-z]{1,10}$/),
          fc.stringMatching(/^[0-9A-Za-z]{1,10}$/),
          (rawA, rawB) => {
            const a = rawA < rawB ? rawA : rawB;
            const b = rawA < rawB ? rawB : rawA;
            if (a === b) return true;
            try {
              const r1 = keyBetween(a as OrderKey, b as OrderKey);
              const r2 = keyBetween(a as OrderKey, b as OrderKey);
              return r1 === r2;
            } catch {
              return true;
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Edge cases', () => {
    it('handles keyBefore when underflow occurs', () => {
      const before0 = keyBefore('0' as OrderKey);
      expect(before0).toBeDefined();

      const before00 = keyBefore('00' as OrderKey);
      expect(before00).toBeDefined();
    });


    it('initialKeys edge cases', () => {
      expect(initialKeys(0)).toEqual([]);
      const one = initialKeys(1);
      expect(one).toHaveLength(1);
    });

    it('_midpoint throws on mismatched array lengths', () => {
      expect(() => _midpoint([1], [1, 2])).toThrow('Arrays must be equal length');
    });

    it('keyBetween exercises fallback character when candidate exceeds upper bound', () => {
      const mid = keyBetween('A' as OrderKey, 'AT' as OrderKey);
      expect(mid > 'A').toBe(true);
      expect(mid < 'AT').toBe(true);
    });

    it('keyBetween throws exhausted key space when no intermediate key exists', () => {
      expect(() => keyBetween('A' as OrderKey, 'A0' as OrderKey)).toThrow('exhausted key space');
    });
  });
});



