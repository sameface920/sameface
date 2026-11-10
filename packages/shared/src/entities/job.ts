/**
 * Job entity — Firestore path: jobs/{jobId}
 *
 * Server-only. Clients get JobPublic (status, progress, step statuses, error key, timestamps).
 *
 * Invariants (enforced by refinements):
 *   - Terminal statuses (succeeded, failed, cancelled) require endedAt
 *   - running status requires a lease
 *   - succeeded forbids error
 *   - failed requires error
 *   - creditsCommitted + creditsReleased <= creditsReserved
 */
import { z } from 'zod';
import {
  JobIdSchema,
  ProjectIdSchema,
  CharacterIdSchema,
  QuoteIdSchema,
  UserIdSchema,
  WorkspaceIdSchema,
} from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { traceIdSchema } from '../primitives/strings.js';
import { costMicrosSchema, jobCreditsSchema, progressSchema } from '../primitives/money.js';
import {
  JobTypeSchema,
  JobStatusSchema,
  JobStepNameSchema,
  StepStatusSchema,
} from '../enums/aspects.js';
import { ErrorCodeSchema } from '../errors/codes.js';
import { SCHEMA_VERSION_CURRENT, JOB_STEPS_MAX } from '../limits.js';

// ---------------------------------------------------------------------------
// Job step record
// ---------------------------------------------------------------------------

export const JobStepSchema = z
  .object({
    status: StepStatusSchema,
    attempts: z.number().int().min(0),
    startedAt: TimestampSchema.optional(),
    endedAt: TimestampSchema.optional(),
    costMicros: costMicrosSchema.optional(),
    provider: z.string().max(64).optional(),
    errorCode: z.string().max(64).optional(),
  })
  .describe('Status and accounting for a single pipeline step.');

export type JobStep = z.infer<typeof JobStepSchema>;

// ---------------------------------------------------------------------------
// Lease (worker lock)
// ---------------------------------------------------------------------------

export const JobLeaseSchema = z
  .object({
    workerId: z.string().max(128).describe('Worker instance identifier.'),
    expiresAt: TimestampSchema.describe('Lease expiry time. Worker must renew before this.'),
  })
  .describe('Distributed lease held by the processing worker.');

export type JobLease = z.infer<typeof JobLeaseSchema>;

// ---------------------------------------------------------------------------
// Error info
// ---------------------------------------------------------------------------

export const JobErrorSchema = z
  .object({
    code: ErrorCodeSchema.describe('Stable error code.'),
    retryable: z.boolean().describe('Whether the job can be retried.'),
    messageKey: z.string().max(128).describe('Stable i18n key for the error message.'),
  })
  .describe('Job terminal error information.');

export type JobError = z.infer<typeof JobErrorSchema>;

// ---------------------------------------------------------------------------
// Steps record (keyed by JobStepName, bounded)
// ---------------------------------------------------------------------------

const recordFn = ((z as unknown as { partialRecord?: typeof z.record }).partialRecord ?? z.record).bind(z);

const StepsRecordSchema = recordFn(JobStepNameSchema, JobStepSchema)
  .refine(
    (r: Record<string, unknown>) => Object.keys(r).length <= JOB_STEPS_MAX,
    `job.steps.too_many (max ${JOB_STEPS_MAX})`
  );

// ---------------------------------------------------------------------------
// Stored document
// ---------------------------------------------------------------------------

export const JobDocBaseSchema = z
  .object({
    id: JobIdSchema.describe('Job identifier.'),
    workspaceId: WorkspaceIdSchema.describe('Owning workspace.'),
    type: JobTypeSchema.describe('Type of work this job performs.'),
    projectId: ProjectIdSchema.nullable().describe(
      'Associated project. Null for character jobs.'
    ),
    characterId: CharacterIdSchema.nullable().describe(
      'Associated character. Null for episode jobs.'
    ),
    status: JobStatusSchema.describe('Current job status.'),
    steps: StepsRecordSchema.describe('Step-level status and accounting.'),
    progress: progressSchema.describe('Overall job progress (0–100 int).'),
    quoteId: QuoteIdSchema.nullable().describe('Quote that was accepted for this job.'),
    creditsReserved: jobCreditsSchema.describe('Credits reserved at job start.'),
    creditsCommitted: jobCreditsSchema.describe('Credits permanently consumed.'),
    creditsReleased: jobCreditsSchema.describe(
      'Credits returned (unused reservation).'
    ),
    costEstimateMicros: costMicrosSchema.describe('Estimated provider cost in micro-USD.'),
    costActualMicros: costMicrosSchema.describe('Actual provider cost in micro-USD.'),
    idempotencyKey: z
      .string()
      .max(128)
      .describe('Client or server idempotency key (UUID v4 or server format).'),
    traceId: traceIdSchema.describe('32-hex distributed trace ID.'),
    lease: JobLeaseSchema.nullable().describe(
      'Worker lease. Non-null while status=running.'
    ),
    error: JobErrorSchema.nullable().describe(
      'Error info. Required when status=failed.'
    ),
    requestedBy: UserIdSchema.describe('UID of the user who triggered this job.'),
    queuedAt: TimestampSchema.optional().describe('When the job entered the queue.'),
    startedAt: TimestampSchema.optional().describe('When the worker began processing.'),
    endedAt: TimestampSchema.optional().describe(
      'When the job reached a terminal status. Required for terminal states.'
    ),
    createdAt: TimestampSchema.describe('Document creation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  });

export const JobDocSchema = JobDocBaseSchema
  // Invariant: terminal statuses require endedAt
  .refine(
    (j) => {
      const terminal = ['succeeded', 'failed', 'cancelled'];
      if (terminal.includes(j.status)) return j.endedAt !== undefined;
      return true;
    },
    { message: 'job.terminal_requires_ended_at', path: ['endedAt'] }
  )
  // Invariant: running requires lease
  .refine(
    (j) => {
      if (j.status === 'running') return j.lease !== null;
      return true;
    },
    { message: 'job.running_requires_lease', path: ['lease'] }
  )
  // Invariant: succeeded forbids error
  .refine(
    (j) => {
      if (j.status === 'succeeded') return j.error === null;
      return true;
    },
    { message: 'job.succeeded_forbids_error', path: ['error'] }
  )
  // Invariant: failed requires error
  .refine(
    (j) => {
      if (j.status === 'failed') return j.error !== null;
      return true;
    },
    { message: 'job.failed_requires_error', path: ['error'] }
  )
  // Invariant: committed + released <= reserved
  .refine(
    (j) => j.creditsCommitted + j.creditsReleased <= j.creditsReserved,
    {
      message: 'job.credits.overcommitted',
      path: ['creditsCommitted'],
    }
  )
  .describe('Job document (Firestore: jobs/{jobId}). Server-only.');

export type JobDoc = z.infer<typeof JobDocSchema>;

// ---------------------------------------------------------------------------
// Public shape — no costs, no lease, no worker data
// ---------------------------------------------------------------------------

export const JobPublicSchema = JobDocBaseSchema.pick({
  id: true,
  type: true,
  projectId: true,
  characterId: true,
  status: true,
  progress: true,
  queuedAt: true,
  startedAt: true,
  endedAt: true,
  createdAt: true,
  updatedAt: true,
})
  .extend({
    stepStatuses: recordFn(JobStepNameSchema, StepStatusSchema)
      .describe('Step name → status (no costs or provider data).'),
    errorMessageKey: z
      .string()
      .max(128)
      .nullable()
      .describe('i18n key for the error message, if failed.'),
  })
  .describe('Client-safe job shape — no costs, lease, or worker data.');

export type JobPublic = z.infer<typeof JobPublicSchema>;

// ---------------------------------------------------------------------------
// Server-only fields (entire document is server-only; expose only JobPublic)
// ---------------------------------------------------------------------------

export const JOB_SERVER_ONLY_FIELDS = [
  'workspaceId',
  'steps',
  'quoteId',
  'creditsReserved',
  'creditsCommitted',
  'creditsReleased',
  'costEstimateMicros',
  'costActualMicros',
  'idempotencyKey',
  'traceId',
  'lease',
  'requestedBy',
  'schemaVersion',
] as const;
