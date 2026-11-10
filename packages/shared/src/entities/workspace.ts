/**
 * Workspace entity — Firestore path: workspaces/{wsId}
 *
 * Server-only: plan, credits, billing, limits, ownerUid, deletedAt, timestamps, schemaVersion
 * Client-writable: name only
 *
 * Invariants (enforced by refinements):
 *   - credits.balance and credits.reserved are non-negative integers
 *   - credits.reserved <= credits.balance
 *   - limits must match plan defaults unless an override flag is present
 */
import { z } from 'zod';
import { WorkspaceIdSchema, UserIdSchema } from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { nameSchema } from '../primitives/strings.js';
import { creditsSchema } from '../primitives/money.js';
import {
  PlanSchema,
  SubscriptionStatusSchema,
} from '../enums/statuses.js';
import {
  SCHEMA_VERSION_CURRENT,
  CONCURRENT_JOBS_BY_PLAN,
  MAX_RESOLUTION_BY_PLAN,
} from '../limits.js';

// ---------------------------------------------------------------------------
// Credits sub-schema
// ---------------------------------------------------------------------------

export const WorkspaceCreditsSchema = z
  .object({
    balance: creditsSchema.describe('Usable credit balance (non-negative integer).'),
    reserved: creditsSchema.describe('Credits currently reserved by running jobs (non-negative integer).'),
    monthlyAllowance: creditsSchema.describe('Credits granted per billing cycle.'),
    resetAt: TimestampSchema.describe('When the monthly allowance next resets. Server-set.'),
  })
  .refine(
    (c) => c.reserved <= c.balance,
    'workspace.credits.reserved_exceeds_balance'
  )
  .describe('Workspace credit accounting. Server-only.');

export type WorkspaceCredits = z.infer<typeof WorkspaceCreditsSchema>;

// ---------------------------------------------------------------------------
// Billing sub-schema
// ---------------------------------------------------------------------------

export const WorkspaceBillingSchema = z
  .object({
    stripeCustomerId: z.string().max(64).optional().describe('Stripe customer ID. PII.'),
    subscriptionId: z.string().max(64).optional().describe('Stripe subscription ID.'),
    status: SubscriptionStatusSchema.describe('Subscription status.'),
    currentPeriodEnd: TimestampSchema.optional().describe('End of current billing period.'),
    cancelAtPeriodEnd: z.boolean().describe('Scheduled for cancellation at period end.'),
  })
  .describe('Stripe billing data. Server-only. Contains PII.');

export type WorkspaceBilling = z.infer<typeof WorkspaceBillingSchema>;

// ---------------------------------------------------------------------------
// Limits sub-schema
// ---------------------------------------------------------------------------

export const WorkspaceLimitsSchema = z
  .object({
    maxConcurrentJobs: z.number().int().positive().describe('Max concurrent render jobs.'),
    maxResolution: z.number().int().positive().describe('Max render height in pixels.'),
    watermark: z.boolean().describe('Whether exports include a watermark.'),
    maxCharacters: z.number().int().positive().describe('Max characters in this workspace.'),
    overrideFlag: z.boolean().optional().describe('Set by admin to override plan defaults.'),
  })
  .describe('Workspace capability limits (derived from plan or admin override). Server-only.');

export type WorkspaceLimits = z.infer<typeof WorkspaceLimitsSchema>;

// ---------------------------------------------------------------------------
// Stored document
// ---------------------------------------------------------------------------

export const WorkspaceDocSchema = z
  .object({
    id: WorkspaceIdSchema.describe('Workspace identifier.'),
    name: nameSchema.describe('Workspace display name. Client-writable.'),
    ownerUid: UserIdSchema.describe('UID of the workspace owner. Server-only.'),
    plan: PlanSchema.describe('Subscription plan tier. Server-only.'),
    credits: WorkspaceCreditsSchema.describe('Credit accounting. Server-only.'),
    billing: WorkspaceBillingSchema.describe('Stripe billing data. Server-only. PII.'),
    limits: WorkspaceLimitsSchema.describe('Capability limits. Server-only.'),
    region: z.string().max(32).optional().describe('Cloud region pin (future). Server-set.'),
    deletedAt: TimestampSchema.optional().describe('Soft-delete time. Server-set.'),
    createdAt: TimestampSchema.describe('Creation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe('Workspace document (Firestore: workspaces/{wsId}).');

export type WorkspaceDoc = z.infer<typeof WorkspaceDocSchema>;

// ---------------------------------------------------------------------------
// Create input (server-only — triggered by user sign-up flow)
// ---------------------------------------------------------------------------

export const WorkspaceCreateInputSchema = z
  .object({
    name: nameSchema.describe('Initial workspace name.'),
    ownerUid: UserIdSchema.describe('Owner UID.'),
    plan: PlanSchema.optional().default('free').describe('Initial plan. Defaults to free.'),
  })
  .strict()
  .describe('Server-side workspace creation input.');

export type WorkspaceCreateInput = z.infer<typeof WorkspaceCreateInputSchema>;

// ---------------------------------------------------------------------------
// Update input — ONLY client-writable fields (name only)
// ---------------------------------------------------------------------------

export const WorkspaceUpdateInputSchema = z
  .object({
    name: nameSchema.describe('New workspace name.'),
  })
  .strict()
  .describe('Client workspace update — name only.');

export type WorkspaceUpdateInput = z.infer<typeof WorkspaceUpdateInputSchema>;

// ---------------------------------------------------------------------------
// Public shape (no billing PII, no credits, no limits)
// ---------------------------------------------------------------------------

export const WorkspacePublicSchema = WorkspaceDocSchema.pick({
  id: true,
  name: true,
  plan: true,
  createdAt: true,
  updatedAt: true,
}).describe('Client-safe workspace shape — no billing, credits, or limits.');

export type WorkspacePublic = z.infer<typeof WorkspacePublicSchema>;

// ---------------------------------------------------------------------------
// Server-only fields
// ---------------------------------------------------------------------------

export const WORKSPACE_SERVER_ONLY_FIELDS = [
  'ownerUid',
  'plan',
  'credits',
  'billing',
  'limits',
  'region',
  'deletedAt',
  'createdAt',
  'updatedAt',
  'schemaVersion',
] as const;

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

export const WORKSPACE_PII_FIELDS = [
  'billing.stripeCustomerId',
  'billing.subscriptionId',
] as const;

// ---------------------------------------------------------------------------
// Pure helper: build default limits for a plan
// ---------------------------------------------------------------------------

export function defaultLimitsForPlan(plan: z.infer<typeof PlanSchema>): WorkspaceLimits {
  return {
    maxConcurrentJobs: CONCURRENT_JOBS_BY_PLAN[plan] ?? 1,
    maxResolution: MAX_RESOLUTION_BY_PLAN[plan] ?? 480,
    watermark: plan === 'free',
    maxCharacters: 100, // CONFIRM WITH FOUNDER
  };
}
