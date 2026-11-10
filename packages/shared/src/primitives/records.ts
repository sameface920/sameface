/**
 * Record and array primitives.
 *
 * Rules:
 *   - Every array has a max length.
 *   - Every record has a max key count and a key regex.
 *   - Prototype-poisoning keys (__proto__, constructor, prototype) are rejected.
 *   - Unbounded structures are not accepted.
 */
import { z } from 'zod';
import { RECORD_MAX_KEYS, RECORD_KEY_MAX, FLAGS_MAX_KEYS } from '../limits.js';

// ---------------------------------------------------------------------------
// Dangerous key detection
// ---------------------------------------------------------------------------

const PROTOTYPE_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function rejectPrototypeKeys(obj: Record<string, unknown>): boolean {
  return !Object.keys(obj).some((k) => PROTOTYPE_POISON_KEYS.has(k));
}

function rejectPrototypeKey(key: string): boolean {
  return !PROTOTYPE_POISON_KEYS.has(key);
}

/** Safe record key: printable ASCII, no prototype-poison names, max RECORD_KEY_MAX chars. */
const RECORD_KEY_RE = /^[A-Za-z0-9_.-]{1,128}$/;

export const recordKeySchema = z
  .string()
  .max(RECORD_KEY_MAX, 'string.too_long')
  .regex(RECORD_KEY_RE, 'string.record_key_invalid')
  .refine(rejectPrototypeKey, 'string.prototype_key')
  .describe('Safe record key: [A-Za-z0-9_.-], max 128 chars, no prototype-poison names.');

// ---------------------------------------------------------------------------
// Bounded boolean flags record (e.g., user feature flags)
// ---------------------------------------------------------------------------

/**
 * A bounded record of boolean flags.
 * Keys: safe record key format.
 * Max: FLAGS_MAX_KEYS entries.
 */
export const flagsRecordSchema = z
  .record(recordKeySchema, z.boolean())
  .refine(
    (obj) => Object.keys(obj).length <= FLAGS_MAX_KEYS,
    `record.too_many_keys (max ${FLAGS_MAX_KEYS})`
  )
  .refine(rejectPrototypeKeys, 'record.prototype_key')
  .describe(`Bounded boolean flags record. Max ${FLAGS_MAX_KEYS} keys.`);

// ---------------------------------------------------------------------------
// Generic bounded record factory
// ---------------------------------------------------------------------------

/**
 * Creates a bounded record schema with a typed value schema and a max key count.
 */
export function boundedRecord<V extends z.ZodTypeAny>(
  valueSchema: V,
  maxKeys: number = RECORD_MAX_KEYS
): z.ZodType<Record<string, z.infer<V>>> {
  return z
    .record(recordKeySchema, valueSchema)
    .refine(
      (obj) => Object.keys(obj).length <= maxKeys,
      `record.too_many_keys (max ${maxKeys})`
    )
    .refine(rejectPrototypeKeys, 'record.prototype_key') as unknown as z.ZodType<
      Record<string, z.infer<V>>
    >;
}

// ---------------------------------------------------------------------------
// Bounded array factory
// ---------------------------------------------------------------------------

/**
 * Creates a bounded array schema with a minimum and maximum length.
 */
export function boundedArray<T extends z.ZodTypeAny>(
  itemSchema: T,
  maxItems: number,
  minItems: number = 0
): z.ZodArray<T> {
  return z
    .array(itemSchema)
    .min(minItems, `array.too_short (min ${minItems})`)
    .max(maxItems, `array.too_long (max ${maxItems})`);
}

// ---------------------------------------------------------------------------
// Re-export helpers
// ---------------------------------------------------------------------------

export { PROTOTYPE_POISON_KEYS };
