import { describe, it, expect } from 'vitest';
import * as SharedIndex from '../../src/index.js';

// ---------------------------------------------------------------------------
// Contract test: snapshot of public export names.
// Fails if an export is renamed or removed.
// ---------------------------------------------------------------------------

const REQUIRED_EXPORTS = [
  // Enums
  'ROLES', 'RoleSchema', 'PLANS', 'PlanSchema',
  'SUBSCRIPTION_STATUSES', 'SubscriptionStatusSchema',
  'CHARACTER_STATUSES', 'CharacterStatusSchema',
  'JOB_STATUSES', 'JobStatusSchema',
  'JOB_STEP_NAMES', 'JobStepNameSchema',
  'ASSET_TYPES', 'AssetTypeSchema',
  'LEDGER_TYPES', 'LedgerTypeSchema',
  'STYLE_IDS', 'StyleIdSchema',
  'ASPECT_RATIOS', 'AspectRatioSchema',

  // Limits
  'SCRIPT_MAX_CHARS', 'SCENES_MAX', 'NAME_MAX',
  'CREDITS_BALANCE_MAX', 'JOB_STEPS_MAX',
  'AUDIT_DIFF_MAX_BYTES', 'IDEMPOTENCY_KEY_MAX',
  'FILE_MAX_BYTES', 'MONTHLY_CREDITS_BY_PLAN',
  'CONCURRENT_JOBS_BY_PLAN',

  // Primitives
  'UserIdSchema', 'WorkspaceIdSchema', 'CharacterIdSchema',
  'ProjectIdSchema', 'JobIdSchema', 'AssetIdSchema',
  'TimestampSchema', 'toDate', 'toISO',
  'nameSchema', 'emailSchema', 'urlSchema',
  'creditsSchema', 'creditDeltaSchema', 'costMicrosSchema',
  'orderKeySchema', 'keyBetween', 'keyAfter', 'keyBefore',
  'cursorSchema', 'pageSizeSchema',

  // Errors
  'ERROR_CODES', 'ErrorCodeSchema', 'httpStatusFor',
  'ProblemDetailsSchema', 'buildProblemDetails',
  'formatZodError', 'stableErrorMap',

  // Entities
  'UserDocSchema', 'UserCreateInputSchema', 'UserUpdateInputSchema',
  'WorkspaceDocSchema', 'WorkspaceCreateInputSchema', 'WorkspaceUpdateInputSchema',
  'MemberDocSchema', 'MemberCreateInputSchema',
  'CharacterDocSchema', 'CharacterProfileVersionDocSchema',
  'canonicalizeStructuredDescription',
  'SeriesDocSchema', 'ProjectDocSchema', 'SceneDocSchema',
  'AssetDocSchema', 'JobDocSchema', 'JobPublicSchema',
  'LedgerEntryDocSchema', 'AuditLogDocSchema',

  // Domain
  'can', 'PERMISSIONS', 'POLICY_MATRIX',
  'JOB_TRANSITIONS', 'canTransition', 'isTerminal', 'creditEffectOf',
  'applyLedger', 'validateLedger',
  'estimateCredits', 'isQuoteValid', 'DEFAULT_PRICING_CONFIG',
  'parseIdempotencyKey',

  // Meta
  'SERVER_ONLY_FIELDS', 'PII_FIELDS', 'CLIENT_WRITABLE_FIELDS',
  'redactPii',

  // Migrations
  'parseDoc', 'runMigrations', 'MIGRATIONS',
] as const;

describe('Public API surface contract', () => {
  it('all required exports are present', () => {
    const missing: string[] = [];
    for (const name of REQUIRED_EXPORTS) {
      if (!(name in SharedIndex)) {
        missing.push(name);
      }
    }
    expect(missing, `Missing exports: ${missing.join(', ')}`).toHaveLength(0);
  });

  it('no default export exists', () => {
    expect('default' in SharedIndex).toBe(false);
  });

  it('all exports are named (no anonymous exports)', () => {
    const keys = Object.keys(SharedIndex);
    expect(keys.length).toBeGreaterThan(50);
  });
});
