/**
 * Firestore Indexes Source — Declarative Index Definitions
 *
 * This is the single source of truth for all composite indexes and
 * single-field overrides. The generator (scripts/gen-firestore-indexes.ts)
 * produces the committed firestore.indexes.json from this file.
 *
 * Rules for index field order (Firestore requirements):
 * 1. Equality filters (==, in, array-contains, array-contains-any) FIRST
 * 2. Inequality filters (<, <=, >, >=, !=, not-in) SECOND (only ONE inequality field allowed)
 * 3. orderBy fields LAST (in the order they appear in the query)
 *
 * Every composite index MUST list at least one catalog query that requires it
 * via requiredByQueries (catalog entry ids).
 */

import type { QueryCatalogEntry } from '../packages/shared/src/firestore/query-catalog';

// ============================================================================
// COMPOSITE INDEXES
// ============================================================================

export interface CompositeIndex {
  /** Stable id — used in catalog requiredIndex field */
  id: string;
  /** The collection group (last segment of the path) */
  collectionGroup: string;
  /** COLLECTION or COLLECTION_GROUP */
  queryScope: 'COLLECTION' | 'COLLECTION_GROUP';
  /** Fields in the correct order for Firestore */
  fields: Array<{
    fieldPath: string;
    /** 'ASCENDING' | 'DESCENDING' | 'ARRAY' (for array-contains/array-contains-any) */
    order?: 'ASCENDING' | 'DESCENDING';
    arrayConfig?: 'CONTAINS';
  }>;
  /** Human-readable reason for this index */
  reason: string;
  /** Catalog entry ids that require this index */
  requiredByQueries: string[];
}

// ============================================================================
// INDEX DEFINITIONS
// ============================================================================

export const COMPOSITE_INDEXES: ReadonlyArray<CompositeIndex> = [
  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'waitlist-email-idea',
    collectionGroup: 'waitlist',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'email', order: 'ASCENDING' },     // equality filter
      { fieldPath: 'idea', order: 'ASCENDING' },      // equality filter
    ],
    reason: 'waitlist-duplicate-check: equality on email + idea (Client SDK, live path)',
    requiredByQueries: ['waitlist-duplicate-check'],
  },
  {
    id: 'waitlist-createdAt-desc',
    collectionGroup: 'waitlist',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'createdAt', order: 'DESCENDING' },
    ],
    reason: 'waitlist-admin-list: order by createdAt desc (Client SDK, live path)',
    requiredByQueries: ['waitlist-admin-list'],
  },
  {
    id: 'views-createdAt-desc',
    collectionGroup: 'views',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'createdAt', order: 'DESCENDING' },
    ],
    reason: 'views-admin-list: order by createdAt desc (Client SDK, live path)',
    requiredByQueries: ['views-admin-list'],
  },

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK)
  // ---------------------------------------------------------------------------
  {
    id: 'users-email',
    collectionGroup: 'users',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'email', order: 'ASCENDING' },
    ],
    reason: 'sync-google-user-by-email: equality on email (Server Admin SDK)',
    requiredByQueries: ['sync-google-user-by-email'],
  },

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK)
  // ---------------------------------------------------------------------------
  {
    id: 'creditLedger-userId-reason',
    collectionGroup: 'creditLedger',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'userId', order: 'ASCENDING' },
      { fieldPath: 'reason', order: 'ASCENDING' },
    ],
    reason: 'credit-ledger-trial-grant-check: equality on userId + reason (Server Admin SDK)',
    requiredByQueries: ['credit-ledger-trial-grant-check'],
  },
// ---------------------------------------------------------------------------
  // AUDIT (Server-only, but queries need indexes for server-side verification)
  // ---------------------------------------------------------------------------
  {
    id: 'auditLogs-scopeKey-seq',
    collectionGroup: 'auditLogs',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'scopeKey', order: 'ASCENDING' },
      { fieldPath: 'seq', order: 'ASCENDING' },
    ],
    reason: 'verifyChain: paginate by scopeKey + seq (Server Admin SDK)',
    requiredByQueries: ['audit-verify-chain'],
  },
  {
    id: 'auditLogs-scopeKey-at',
    collectionGroup: 'auditLogs',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'scopeKey', order: 'ASCENDING' },
      { fieldPath: 'at', order: 'DESCENDING' },
    ],
    reason: 'audit-admin-list: scopeKey + at desc (Server Admin SDK)',
    requiredByQueries: ['audit-admin-list'],
  },
  {
    id: 'auditLogs-action-at',
    collectionGroup: 'auditLogs',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'action', order: 'ASCENDING' },
      { fieldPath: 'at', order: 'DESCENDING' },
    ],
    reason: 'audit-by-action: action + at desc (Server Admin SDK)',
    requiredByQueries: ['audit-by-action'],
  },
  {
    id: 'auditLogs-actorId-at',
    collectionGroup: 'auditLogs',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'actor.id', order: 'ASCENDING' },
      { fieldPath: 'at', order: 'DESCENDING' },
    ],
    reason: 'audit-by-actor: actor.id + at desc (Server Admin SDK)',
    requiredByQueries: ['audit-by-actor'],
  },
  {
    id: 'auditChains-scopeKey',
    collectionGroup: 'auditChains',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: '__name__', order: 'ASCENDING' },
    ],
    reason: 'auditChains head lookup by scopeKey (Server Admin SDK)',
    requiredByQueries: ['audit-chain-head'],
  },
  {
    id: 'auditKeys-idempotencyKey',
    collectionGroup: 'auditKeys',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: '__name__', order: 'ASCENDING' },
    ],
    reason: 'Idempotency key lookup (Server Admin SDK)',
    requiredByQueries: ['audit-idempotency-key'],
  },
  {
    id: 'auditOutbox-deadLettered-nextAttempt',
    collectionGroup: 'auditOutbox',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'deadLettered', order: 'ASCENDING' },
      { fieldPath: 'nextAttemptAt', order: 'ASCENDING' },
    ],
    reason: 'Outbox drainer: pending flag + due time (Server Admin SDK)',
    requiredByQueries: ['audit-outbox-drain'],
  },
  {
    id: 'auditCheckpoints-scopeKey-seq',
    collectionGroup: 'auditCheckpoints',
    queryScope: 'COLLECTION',
    fields: [
      { fieldPath: 'scopeKey', order: 'ASCENDING' },
      { fieldPath: 'seq', order: 'DESCENDING' },
    ],
    reason: 'Checkpoint lookup by scope + latest seq (Server Admin SDK)',
    requiredByQueries: ['audit-checkpoint-lookup'],
  },
] as const;

// ============================================================================
// SINGLE-FIELD OVERRIDES (Exemptions)
// ============================================================================

export interface FieldOverride {
  /** Stable id */
  id: string;
  /** The collection group, or '*' for all collections */
  collectionGroup: string;
  /** Field path to exempt */
  fieldPath: string;
  /** Indexes to disable. Empty array = disable all indexing for this field. */
  indexes: Array<'ASCENDING' | 'DESCENDING' | 'ARRAY'>;
  /** Reason for exemption — must prove the field is NEVER queried */
  reason: string;
  /** Catalog entries that would be affected if this field were indexed (for verification) */
  verifiedNotQueriedBy: string[];
}

// ============================================================================
// FIELD OVERRIDES — Large text/blob fields never queried
// ============================================================================

export const FIELD_OVERRIDES: ReadonlyArray<FieldOverride> = [
  // ---------------------------------------------------------------------------
  // User entity
  // ---------------------------------------------------------------------------
  {
    id: 'user-onboarding-goal',
    collectionGroup: 'users',
    fieldPath: 'onboarding.goal',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Large text field (max 200 chars), never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'user-onboarding-platform',
    collectionGroup: 'users',
    fieldPath: 'onboarding.platform',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Short text (max 80 chars), never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'user-attribution-referrer',
    collectionGroup: 'users',
    fieldPath: 'attribution.referrer',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'URL string (max 500 chars), never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'user-flags',
    collectionGroup: 'users',
    fieldPath: 'flags',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Map of feature flags, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Workspace entity
  // ---------------------------------------------------------------------------
  {
    id: 'workspace-billing-stripeCustomerId',
    collectionGroup: 'workspaces',
    fieldPath: 'billing.stripeCustomerId',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'PII field, never queried (server-only)',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'workspace-billing-subscriptionId',
    collectionGroup: 'workspaces',
    fieldPath: 'billing.subscriptionId',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'PII field, never queried (server-only)',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Character entity
  // ---------------------------------------------------------------------------
  {
    id: 'character-description',
    collectionGroup: 'characters',
    fieldPath: 'description',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Large text (max 2000 chars), never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'character-structuredDescription-face',
    collectionGroup: 'characters',
    fieldPath: 'structuredDescription.face',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'PII: structured face description, never queried',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'character-structuredDescription-body',
    collectionGroup: 'characters',
    fieldPath: 'structuredDescription.body',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'PII: structured body description, never queried',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'character-structuredDescription-outfit',
    collectionGroup: 'characters',
    fieldPath: 'structuredDescription.outfit',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Structured description, never queried',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Project entity
  // ---------------------------------------------------------------------------
  {
    id: 'project-script',
    collectionGroup: 'projects',
    fieldPath: 'script',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Large script text (max 20000 chars), never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'project-voiceSettings',
    collectionGroup: 'projects',
    fieldPath: 'voiceSettings',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Map of voice settings, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Scene entity
  // ---------------------------------------------------------------------------
  {
    id: 'scene-text',
    collectionGroup: 'scenes',
    fieldPath: 'text',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Scene text (max 1000 chars), never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'scene-backgroundRef',
    collectionGroup: 'scenes',
    fieldPath: 'backgroundRef',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Asset reference, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Asset entity
  // ---------------------------------------------------------------------------
  {
    id: 'asset-storageKey',
    collectionGroup: 'assets',
    fieldPath: 'storageKey',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Storage path (PII), never queried',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Job entity
  // ---------------------------------------------------------------------------
  {
    id: 'job-steps',
    collectionGroup: 'jobs',
    fieldPath: 'steps',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Complex map of step statuses, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'job-lease',
    collectionGroup: 'jobs',
    fieldPath: 'lease',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Worker lease object, never queried',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'job-error',
    collectionGroup: 'jobs',
    fieldPath: 'error',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Error object, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Credit Ledger entity
  // ---------------------------------------------------------------------------
  {
    id: 'creditLedger-stripeEventId',
    collectionGroup: 'creditLedger',
    fieldPath: 'stripeEventId',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Stripe event reference (PII), never queried',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Audit entity
  // ---------------------------------------------------------------------------
  {
    id: 'audit-before',
    collectionGroup: 'auditLogs',
    fieldPath: 'before',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Before diff (potentially large), never queried',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-after',
    collectionGroup: 'auditLogs',
    fieldPath: 'after',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'After diff (potentially large), never queried',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-ipTruncated',
    collectionGroup: 'auditLogs',
    fieldPath: 'ipTruncated',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Truncated IP (PII), never queried',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-target',
    collectionGroup: 'auditLogs',
    fieldPath: 'target',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Target entity reference, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-reason',
    collectionGroup: 'auditLogs',
    fieldPath: 'reason',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Reason text (max 500 chars), never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-traceId',
    collectionGroup: 'auditLogs',
    fieldPath: 'traceId',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Trace ID, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-requestId',
    collectionGroup: 'auditLogs',
    fieldPath: 'requestId',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Request correlation ID, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-criticality',
    collectionGroup: 'auditLogs',
    fieldPath: 'criticality',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Criticality enum, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-prevHash',
    collectionGroup: 'auditLogs',
    fieldPath: 'prevHash',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Previous hash, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-hash',
    collectionGroup: 'auditLogs',
    fieldPath: 'hash',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Current hash, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-schemaVersion',
    collectionGroup: 'auditLogs',
    fieldPath: 'schemaVersion',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Schema version, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-actor-id',
    collectionGroup: 'auditLogs',
    fieldPath: 'actor.id',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Actor ID (hashed/opaque), used in queries but not range filtered',
    verifiedNotQueriedBy: ['audit-by-actor'],
  },
  {
    id: 'audit-target-id',
    collectionGroup: 'auditLogs',
    fieldPath: 'target.id',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Target entity ID, never range filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-target-workspaceId',
    collectionGroup: 'auditLogs',
    fieldPath: 'target.workspaceId',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Target workspace context, never range filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'audit-target-type',
    collectionGroup: 'auditLogs',
    fieldPath: 'target.type',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Target entity type, never range filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },

  // ---------------------------------------------------------------------------
  // Waitlist/Views (live collections)
  // ---------------------------------------------------------------------------
  {
    id: 'waitlist-useCase',
    collectionGroup: 'waitlist',
    fieldPath: 'useCase',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Free text, never filtered or ordered',
    verifiedNotQueriedBy: ['waitlist-duplicate-check', 'waitlist-admin-list'],
  },
  {
    id: 'waitlist-pricePick',
    collectionGroup: 'waitlist',
    fieldPath: 'pricePick',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Free text, never filtered or ordered',
    verifiedNotQueriedBy: ['waitlist-duplicate-check', 'waitlist-admin-list'],
  },
  {
    id: 'waitlist-utm',
    collectionGroup: 'waitlist',
    fieldPath: 'utm_source',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'UTM params, never filtered or ordered',
    verifiedNotQueriedBy: ['waitlist-duplicate-check', 'waitlist-admin-list'],
  },
  {
    id: 'waitlist-utm-medium',
    collectionGroup: 'waitlist',
    fieldPath: 'utm_medium',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'UTM params, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'waitlist-utm-campaign',
    collectionGroup: 'waitlist',
    fieldPath: 'utm_campaign',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'UTM params, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'waitlist-referrer',
    collectionGroup: 'waitlist',
    fieldPath: 'referrer',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Referrer URL, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'views-idea',
    collectionGroup: 'views',
    fieldPath: 'idea',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Idea type, never filtered or ordered',
    verifiedNotQueriedBy: ['views-admin-list'],
  },
  {
    id: 'views-utm',
    collectionGroup: 'views',
    fieldPath: 'utm_source',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'UTM params, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
  {
    id: 'views-referrer',
    collectionGroup: 'views',
    fieldPath: 'referrer',
    indexes: ['ASCENDING', 'DESCENDING', 'ARRAY'],
    reason: 'Referrer URL, never filtered or ordered',
    verifiedNotQueriedBy: ['*'],
  },
] as const;

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Verify that no exempted field appears in any catalog query's filters or orderBy.
 * This must be called by the generator to prevent accidental exemption of queried fields.
 */
export function verifyFieldOverrides(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Import catalog dynamically to avoid circular deps
  const { QUERY_CATALOG } = require('../packages/shared/src/firestore/query-catalog.ts');

  const allQueriedFields = new Set<string>();
  for (const entry of QUERY_CATALOG) {
    for (const f of entry.filters) {
      allQueriedFields.add(`${entry.collectionGroup}.${f.field}`);
    }
    for (const o of entry.orderBy) {
      allQueriedFields.add(`${entry.collectionGroup}.${o.field}`);
    }
  }

  for (const override of FIELD_OVERRIDES) {
    const key = `${override.collectionGroup}.${override.fieldPath}`;
    if (allQueriedFields.has(key)) {
      errors.push(`Field override "${override.id}" exempts field "${key}" which IS queried by catalog`);
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Verify that every composite index has at least one requiredByQueries entry
 * and that entry exists in the catalog.
 */
export function verifyCompositeIndexes(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const { QUERY_CATALOG } = require('../packages/shared/src/firestore/query-catalog.ts');
  const catalogIds = new Set(QUERY_CATALOG.map(e => e.id));

  for (const index of COMPOSITE_INDEXES) {
    if (index.requiredByQueries.length === 0) {
      errors.push(`Index "${index.id}" has no requiredByQueries — every index must serve at least one catalog query`);
    }
    for (const qId of index.requiredByQueries) {
      if (!catalogIds.has(qId)) {
        errors.push(`Index "${index.id}" references unknown catalog query "${qId}"`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}