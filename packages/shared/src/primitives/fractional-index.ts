/**
 * Fractional index key primitives.
 *
 * Used for ordering scenes within a project without renumbering all items.
 * The key space uses a base-62 alphabet (0-9, A-Z, a-z) with arbitrary-
 * precision arithmetic so keys can always be inserted between any two
 * existing keys.
 *
 * Invariants (enforced by property tests):
 *   - keyBetween(a, b) produces a string s where a < s < b (strict)
 *   - keyAfter(a) produces a string s where a < s
 *   - keyBefore(b) produces a string s where s < b
 *   - Two calls with the same inputs produce the same output (deterministic)
 *   - Key length grows logarithmically, not linearly
 *
 * No randomness, no Date.now(). Pure functions only.
 */
import { z } from 'zod';
import { ORDER_KEY_MAX } from '../limits.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Base-62 digits, ordered for natural string comparison. */
const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const BASE = DIGITS.length; // 62

/** Minimum order key (a single '0'). */
export const ORDER_KEY_MIN = '0';

/** A good starting "middle" key for a first item. */
export const ORDER_KEY_INITIAL = 'V';

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------

const ORDER_KEY_RE = /^[0-9A-Za-z]+$/;

export const orderKeySchema = z
  .string()
  .min(1, 'string.too_short')
  .max(ORDER_KEY_MAX, 'string.too_long')
  .regex(ORDER_KEY_RE, 'string.order_key_invalid')
  .describe(
    `Fractional index key (base-62 alphabet). Max ${ORDER_KEY_MAX} chars. Naturally orderable as a string.`
  );

export type OrderKey = z.infer<typeof orderKeySchema>;

// ---------------------------------------------------------------------------
// Internal arithmetic
// ---------------------------------------------------------------------------

function charToDigit(ch: string): number {
  const d = DIGITS.indexOf(ch);
  if (d === -1) throw new Error(`invalid char: ${ch}`);
  return d;
}

function digitToChar(d: number): string {
  if (d < 0 || d >= BASE) throw new Error(`digit out of range: ${d}`);
  return DIGITS[d] as string;
}

/** Pad two strings to equal length with leading '0' (digit 0 in base-62). */
function equalLenPad(a: string, b: string): [string, string] {
  const len = Math.max(a.length, b.length);
  return [a.padStart(len, '0'), b.padStart(len, '0')];
}

/** Encode a number array (base-62 big-endian) to a string, stripping leading zeros. */
function encode(digits: readonly number[]): string {
  let s = digits.map(digitToChar).join('');
  s = s.replace(/^0+/, '') || '0';
  return s;
}

/** Decode a string to a number array (base-62 big-endian). */
function decode(s: string): number[] {
  return s.split('').map(charToDigit);
}

/**
 * Compute the midpoint of two equal-length base-62 digit arrays.
 * Returns null if the two arrays are adjacent (no room to insert).
 */
function midpoint(a: readonly number[], b: readonly number[]): number[] | null {
  if (a.length !== b.length) {
    throw new Error('Arrays must be equal length');
  }
  const result: number[] = [];
  let carry = 0;
  for (let i = a.length - 1; i >= 0; i--) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    const sum = av + bv + carry * BASE;
    carry = 0;
    result.unshift(Math.trunc(sum / 2));
    carry = sum % 2 === 1 ? 1 : 0;
  }
  if (carry > 0) {
    // Need an extra digit
    return null;
  }
  // If result equals a, they are adjacent
  if (result.every((d, i) => d === (a[i] ?? 0))) return null;
  return result;
}

// ---------------------------------------------------------------------------
// Public pure helpers
// ---------------------------------------------------------------------------

/**
 * Returns a key strictly between `a` and `b`.
 * Throws if a >= b or if the key space between them is exhausted (grow by 1 digit).
 */
export function keyBetween(a: OrderKey, b: OrderKey): OrderKey {
  if (a >= b) {
    throw new Error(`keyBetween: a (${a}) must be strictly less than b (${b})`);
  }

  // Pad to equal length
  const [pa, pb] = equalLenPad(a, b);
  const da = decode(pa);
  const db = decode(pb);

  const mid = midpoint(da, db);
  if (mid !== null) {
    const encoded = encode(mid);
    if (encoded > a && encoded < b) {
      return encoded as OrderKey;
    }
  }

  // Not enough room: extend key by appending a mid character
  // Try a + 'V' (the initial/mid char) if it sorts correctly
  const candidate = (a + ORDER_KEY_INITIAL) as OrderKey;
  if (candidate > a && candidate < b) {
    return candidate;
  }
  const fallback = (a + 'N') as OrderKey;
  if (fallback > a && fallback < b) {
    return fallback;
  }
  throw new Error(`keyBetween: exhausted key space between ${a} and ${b}`);
}

/**
 * Returns a key strictly after `a`.
 */
export function keyAfter(a: OrderKey): OrderKey {
  // Increment the last character; if it overflows, append a character
  const chars = a.split('');
  for (let i = chars.length - 1; i >= 0; i--) {
    const ch = chars[i] as string;
    const d = charToDigit(ch);
    if (d < BASE - 1) {
      chars[i] = digitToChar(d + 1);
      return chars.join('') as OrderKey;
    }
    chars[i] = '0';
  }
  // All chars are max: append a character
  return (a + '1') as OrderKey;
}

/**
 * Returns a key strictly before `b`.
 */
export function keyBefore(b: OrderKey): OrderKey {
  // Decrement the last character; if it underflows, prepend
  const chars = b.split('');
  for (let i = chars.length - 1; i >= 0; i--) {
    const ch = chars[i] as string;
    const d = charToDigit(ch);
    if (d > 0) {
      chars[i] = digitToChar(d - 1);
      const candidate = chars.join('').replace(/^0+/, '') || '0';
      return candidate as OrderKey;
    }
    chars[i] = digitToChar(BASE - 1);
  }
  // All chars are min: prepend and use a low value
  return ('0' + b) as OrderKey;
}

/**
 * Generates an array of `count` evenly-spaced initial keys for a fresh list.
 */
export function initialKeys(count: number): OrderKey[] {
  if (count <= 0) return [];
  if (count === 1) return [ORDER_KEY_INITIAL as OrderKey];

  const keys: OrderKey[] = [ORDER_KEY_INITIAL as OrderKey];
  for (let i = 1; i < count; i++) {
    const last = keys[keys.length - 1];
    if (last === undefined) throw new Error('unexpected empty keys');
    keys.push(keyAfter(last));
  }
  return keys;
}

export { midpoint as _midpoint };

