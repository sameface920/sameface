/**
 * Credit Ledger Entry — Firestore path: workspaces/{wsId}/creditLedger/{id}
 *
 * APPEND-ONLY. No update or delete schema.
 *
 * Idempotency key format per type:
 *   reserve:{jobId}      — for reserve entries
 *   commit:{jobId}       — for commit entries
 *   release:{jobId}      — for release entries
 *   stripe:{eventId}     — for topup/refund from Stripe
 *   adjust:{auditId}     — for admin adjustments
 *   grant:{reason}       — for system grants
 *   expire:{period}      — for monthly expiry
 */
import { z } from 'zod';
import {
  LedgerIdSchema,
  JobIdSchema,
  WorkspaceIdSchema,
} from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { creditsSchema } from '../primitives/money.js';
import { LedgerTypeSchema, ActorTypeSchema } from '../enums/statuses.js';
import { SCHEMA_VERSION_CURRENT, IDEMPOTENCY_KEY_MAX, ADJUST_REASON_MIN } from '../limits.js';

// ---------------------------------------------------------------------------
// Actor sub-schema
// ---------------------------------------------------------------------------

export const LedgerActorSchema = z
  .object({
    type: ActorTypeSchema,
    id: z.string().max(128).describe('Actor UID, service ID, or webhook ID.'),
  })
  .describe('Who triggered this ledger entry.');

export type LedgerActor = z.infer<typeof LedgerActorSchema>;

// ---------------------------------------------------------------------------
// Stored document (append-only — no update/delete schemas)
// ---------------------------------------------------------------------------

export const LedgerEntryDocSchema = z
  .object({
    id: LedgerIdSchema.describe('Ledger entry identifier.'),
    workspaceId: WorkspaceIdSchema.describe('Owning workspace.'),
    type: LedgerTypeSchema.describe('Entry type (determines sign and constraints).'),
    amount: z
      .number()
      .int()
      .positive()
      .describe(
        'Positive integer amount. Direction is determined by type (reserve/commit/expire/refund = debit-side; grant/topup/release/adjust = credit-side).'
      ),
    jobId: JobIdSchema.nullable().describe(
      'Associated job. Required for reserve, commit, release. Null for topup/grant/adjust.'
    ),
    stripeEventId: z.string().max(128).nullable().describe(
      'Stripe event ID for topup/refund. PII.'
    ),
    idempotencyKey: z
      .string()
      .min(1)
      .max(IDEMPOTENCY_KEY_MAX)
      .describe(
        'Idempotency key. Format: reserve:{jobId}, commit:{jobId}, release:{jobId}, stripe:{eventId}, adjust:{auditId}, grant:{reason}, expire:{period}.'
      ),
    actor: LedgerActorSchema,
    reason: z
      .string()
      .max(500)
      .optional()
      .describe(
        'Required for adjust, refund, expire. Admin must provide at least 10 chars.'
      ),
    balanceAfter: creditsSchema.describe('Workspace balance after this entry. Server-computed.'),
    reservedAfter: creditsSchema.describe('Workspace reserved after this entry. Server-computed.'),
    createdAt: TimestampSchema.describe('Entry creation time (immutable). Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  // Cross-field: reserve, commit, release require jobId
  .refine(
    (e) => {
      if (['reserve', 'commit', 'release'].includes(e.type)) {
        return e.jobId !== null;
      }
      return true;
    },
    { message: 'ledger.job_id_required_for_type', path: ['jobId'] }
  )
  // Cross-field: adjust/refund/expire require reason (min 10 chars)
  .refine(
    (e) => {
      if (['adjust', 'refund', 'expire'].includes(e.type)) {
        return e.reason !== undefined && e.reason.length >= ADJUST_REASON_MIN;
      }
      return true;
    },
    {
      message: `ledger.reason_required (min ${ADJUST_REASON_MIN} chars)`,
      path: ['reason'],
    }
  )
  // Cross-field: adjust requires admin actor
  .refine(
    (e) => {
      if (e.type === 'adjust') return e.actor.type === 'admin';
      return true;
    },
    { message: 'ledger.adjust_requires_admin', path: ['actor'] }
  )
  // Cross-field: grant and topup require stripeEventId or system/webhook actor
  .refine(
    (e) => {
      if (e.type === 'topup') {
        return e.stripeEventId !== null || e.actor.type === 'system';
      }
      return true;
    },
    { message: 'ledger.topup_requires_stripe_or_system', path: ['stripeEventId'] }
  )
  .describe(
    'Credit ledger entry (Firestore: workspaces/{wsId}/creditLedger/{id}). Append-only.'
  );

export type LedgerEntryDoc = z.infer<typeof LedgerEntryDocSchema>;

// ---------------------------------------------------------------------------
// Server-only fields (entire document is server-side)
// ---------------------------------------------------------------------------

export const LEDGER_SERVER_ONLY_FIELDS = [
  'id',
  'workspaceId',
  'balanceAfter',
  'reservedAfter',
  'createdAt',
  'schemaVersion',
] as const;

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

export const LEDGER_PII_FIELDS = ['stripeEventId'] as const;
