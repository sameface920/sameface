/**
 * Idempotency key primitives.
 *
 * Client-supplied keys: UUID v4 format only.
 * Server-derived keys: structured format per ledger type.
 *   reserve:{jobId}
 *   commit:{jobId}
 *   release:{jobId}
 *   stripe:{eventId}
 *   adjust:{auditId}
 *   grant:{reason}
 *   expire:{period}
 */
import { z } from 'zod';
import { IDEMPOTENCY_KEY_MAX } from '../limits.js';

// ---------------------------------------------------------------------------
// UUID v4 format (client-supplied)
// ---------------------------------------------------------------------------

const UUID_V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const clientIdempotencyKeySchema = z
  .string()
  .regex(UUID_V4_RE, 'string.idempotency_key_format')
  .describe('Client-supplied idempotency key (UUID v4 format only).');

export type ClientIdempotencyKey = z.infer<typeof clientIdempotencyKeySchema>;

// ---------------------------------------------------------------------------
// Server-derived key format
// ---------------------------------------------------------------------------

const SERVER_KEY_RE = /^[a-z_]+:[A-Za-z0-9_/-]{1,100}$/;

export const serverIdempotencyKeySchema = z
  .string()
  .max(IDEMPOTENCY_KEY_MAX)
  .regex(SERVER_KEY_RE, 'string.idempotency_key_format')
  .describe('Server-derived idempotency key: type:ref format.');

// ---------------------------------------------------------------------------
// Parsed server idempotency key
// ---------------------------------------------------------------------------

export type ServerKeyType =
  | 'reserve'
  | 'commit'
  | 'release'
  | 'stripe'
  | 'adjust'
  | 'grant'
  | 'expire';

const SERVER_KEY_TYPES: ReadonlySet<ServerKeyType> = new Set([
  'reserve',
  'commit',
  'release',
  'stripe',
  'adjust',
  'grant',
  'expire',
]);

export interface ParsedIdempotencyKey {
  type: ServerKeyType;
  ref: string;
}

/**
 * Parses a server-derived idempotency key into its type and ref components.
 * Returns null if the key doesn't match the server format or has an unknown type.
 */
export function parseIdempotencyKey(key: string): ParsedIdempotencyKey | null {
  const colonIdx = key.indexOf(':');
  if (colonIdx === -1) return null;

  const type = key.slice(0, colonIdx) as string;
  const ref = key.slice(colonIdx + 1);

  if (!SERVER_KEY_TYPES.has(type as ServerKeyType)) return null;
  if (ref.length === 0 || ref.length > 100) return null;

  return { type: type as ServerKeyType, ref };
}

// ---------------------------------------------------------------------------
// Builder helpers (pure — no randomness)
// ---------------------------------------------------------------------------

export function idempotencyKeyForReserve(jobId: string): string {
  return `reserve:${jobId}`;
}

export function idempotencyKeyForCommit(jobId: string): string {
  return `commit:${jobId}`;
}

export function idempotencyKeyForRelease(jobId: string): string {
  return `release:${jobId}`;
}

export function idempotencyKeyForStripe(eventId: string): string {
  return `stripe:${eventId}`;
}

export function idempotencyKeyForAdjust(auditId: string): string {
  return `adjust:${auditId}`;
}
