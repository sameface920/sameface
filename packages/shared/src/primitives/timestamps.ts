/**
 * Timestamp primitives.
 *
 * Firestore's Timestamp class cannot be imported here (it is a Firebase SDK
 * type). Instead we accept any of:
 *   1. A JavaScript `Date`
 *   2. An ISO 8601 string
 *   3. A Firestore Timestamp-like object { seconds, nanoseconds }
 *
 * All three are transformed to a plain JavaScript `Date` on output.
 *
 * Rules:
 *   - createdAt / updatedAt are ALWAYS server-set.
 *     They are OMITTED from all client input schemas by construction.
 *   - Never call Date.now() or new Date() inside schemas — accept a clock
 *     function as a parameter where a "now" value is needed.
 */
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Firestore Timestamp-like structural shape
// ---------------------------------------------------------------------------

const FirestoreTimestampLikeSchema = z
  .object({
    seconds: z.number().int().describe('Unix seconds component of the timestamp.'),
    nanoseconds: z
      .number()
      .int()
      .min(0)
      .max(999_999_999)
      .describe('Nanoseconds component (0–999999999).'),
  })
  .describe('Firestore Timestamp-like object { seconds, nanoseconds }.');

export type FirestoreTimestampLike = z.infer<typeof FirestoreTimestampLikeSchema>;

// ---------------------------------------------------------------------------
// TimestampLike — the union of all accepted input forms
// ---------------------------------------------------------------------------

/**
 * Accepts any timestamp representation and outputs a JavaScript Date.
 *
 * Input:  Date | ISO-8601 string | { seconds: number; nanoseconds: number }
 * Output: Date
 */
export const TimestampSchema = z
  .union([
    z.date(),
    z.string().datetime({ offset: true }),
    FirestoreTimestampLikeSchema,
  ])
  .transform((val): Date => {
    if (val instanceof Date) return val;
    if (typeof val === 'string') return new Date(val);
    // Firestore Timestamp-like: convert seconds + nanoseconds to ms
    return new Date(val.seconds * 1_000 + Math.trunc(val.nanoseconds / 1_000_000));
  })
  .describe('Accepts Firestore Timestamp, ISO-8601 string, or Date. Outputs Date.');

export type TimestampInput = z.input<typeof TimestampSchema>;
export type TimestampOutput = z.output<typeof TimestampSchema>; // Date

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Converts a TimestampLike value to a Date without going through Zod parsing.
 * Use in hot paths where you've already validated the type externally.
 */
export function toDate(ts: TimestampInput): Date {
  if (ts instanceof Date) return ts;
  if (typeof ts === 'string') return new Date(ts);
  return new Date(ts.seconds * 1_000 + Math.trunc(ts.nanoseconds / 1_000_000));
}

/**
 * Converts a Date (or TimestampLike) to an ISO-8601 string.
 */
export function toISO(ts: TimestampInput): string {
  return toDate(ts).toISOString();
}

/**
 * Converts a Date to a Firestore Timestamp-like object.
 * Useful when writing back to Firestore in an environment where the SDK is
 * not available and you need the raw shape.
 */
export function toTimestampLike(date: Date): FirestoreTimestampLike {
  const ms = date.getTime();
  const seconds = Math.trunc(ms / 1_000);
  const nanoseconds = (ms % 1_000) * 1_000_000;
  return { seconds, nanoseconds };
}
