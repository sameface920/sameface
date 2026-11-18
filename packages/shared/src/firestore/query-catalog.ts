/**
 * Firestore Query Catalog — Single Source of Truth
 *
 * Every Firestore query shape the app runs MUST be declared here.
 * The guard script (scripts/check-query-catalog.ts) verifies that all
 * query-building calls in the codebase are covered by an entry.
 *
 * Adding a new query:
 * 1. Add an entry here with a stable id
 * 2. Run `npm run check-query-catalog` to verify coverage
 * 3. If the query needs a composite index, add it in config/firestore-indexes.source.ts
 */

export type QueryScope = 'COLLECTION' | 'COLLECTION_GROUP';
export type FilterOperator =
  | '=='
  | '<'
  | '<='
  | '>'
  | '>='
  | '!='
  | 'in'
  | 'not-in'
  | 'array-contains'
  | 'array-contains-any';
export type OrderDirection = 'asc' | 'desc';

export interface QueryFilter {
  field: string;
  op: FilterOperator;
  valueType: 'string' | 'number' | 'boolean' | 'timestamp' | 'array' | 'null';
}

export interface QueryOrderBy {
  field: string;
  direction: OrderDirection;
}

export interface QueryCatalogEntry {
  /** Stable, unique slug — never change after creation */
  id: string;
  /** Human-readable description */
  description: string;
  /** Whether this queries a collection or a collection group */
  scope: QueryScope;
  /** The collection ID (last segment) being queried */
  collectionGroup: string;
  /** Equality/inequality/array filters in the order they appear in the query */
  filters: QueryFilter[];
  /** orderBy clauses in the order they appear */
  orderBy: QueryOrderBy[];
  /** Limit value if present */
  limit?: number;
  /** Files and line numbers where this query shape is used */
  usedBy: Array<{ file: string; line: number }>;
  /** The index id from config/firestore-indexes.source.ts that satisfies this query,
   * or "none: single-field or index merging is enough" with a one-line reason */
  requiredIndex: string;
  /** Who owns this query (team/area) */
  owner: string;
  /** True if this query is on the live waitlist path (waitlist-validator) */
  isLiveWaitlist: boolean;
  /** True if this runs on the server via Admin SDK (bypasses security rules) */
  isServerOnly: boolean;
}

// ============================================================================
// QUERY CATALOG
// ============================================================================

export const QUERY_CATALOG: ReadonlyArray<QueryCatalogEntry> = [
  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'waitlist-duplicate-check',
    description: 'Check if email+idea already exists in waitlist (client-side duplicate prevention)',
    scope: 'COLLECTION',
    collectionGroup: 'waitlist',
    filters: [
      { field: 'email', op: '==', valueType: 'string' },
      { field: 'idea', op: '==', valueType: 'string' },
    ],
    orderBy: [],
    limit: undefined,
    usedBy: [
      { file: 'waitlist-validator/src/lib/firestore.ts', line: 115 },
    ],
    requiredIndex: 'waitlist-email-idea',
    owner: 'waitlist-validator',
    isLiveWaitlist: true,
    isServerOnly: false,
  },
  {
    id: 'waitlist-admin-list',
    description: 'Admin fetch all waitlist entries ordered by newest first',
    scope: 'COLLECTION',
    collectionGroup: 'waitlist',
    filters: [],
    orderBy: [{ field: 'createdAt', direction: 'desc' }],
    limit: undefined,
    usedBy: [
      { file: 'waitlist-validator/src/lib/firestore.ts', line: 188 },
    ],
    requiredIndex: 'waitlist-createdAt-desc',
    owner: 'waitlist-validator',
    isLiveWaitlist: true,
    isServerOnly: false,
  },
  {
    id: 'views-admin-list',
    description: 'Admin fetch all page views ordered by newest first',
    scope: 'COLLECTION',
    collectionGroup: 'views',
    filters: [],
    orderBy: [{ field: 'createdAt', direction: 'desc' }],
    limit: undefined,
    usedBy: [
      { file: 'waitlist-validator/src/lib/firestore.ts', line: 214 },
    ],
    requiredIndex: 'views-createdAt-desc',
    owner: 'waitlist-validator',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [
      { field: 'email', op: '==', valueType: 'string' },
    ],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'credit-ledger-trial-grant-check',
    description: 'Check if trial grant already exists for user (idempotency)',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [
      { field: 'userId', op: '==', valueType: 'string' },
      { field: 'reason', op: '==', valueType: 'string' },
    ],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 96 },
    ],
    requiredIndex: 'creditLedger-userId-reason',
    owner: 'billing',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'users-paginated-by-name',
    description: 'Paginated scan of users by document ID for batch processing',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [{ field: '__name__', direction: 'asc' }],
    limit: undefined, // PAGE_SIZE at runtime
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 198 },
    ],
    requiredIndex: 'none: single-field __name__ is automatic',
    owner: 'scripts',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // PROVISIONING (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'provision-user-by-uid',
    description: 'Get user document by UID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 264 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 558 },
    ],
    requiredIndex: 'users-by-uid',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-workspace-by-id',
    description: 'Get workspace document by ID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'workspaces',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 266 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 560 },
    ],
    requiredIndex: 'workspaces-by-id',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-idempotency-key',
    description: 'Check idempotency key for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'idempotency',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 269 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 562 },
    ],
    requiredIndex: 'idempotency-by-key',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-ledger-create',
    description: 'Create ledger entry for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 418 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 594 },
    ],
    requiredIndex: 'creditLedger-create',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'legal-consent-user-get',
    description: 'Get user document for legal consent',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 140 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'legal-consents-subcollection',
    description: 'Get user consents subcollection',
    scope: 'COLLECTION_GROUP',
    collectionGroup: 'consents',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 124 },
    ],
    requiredIndex: 'consents-by-user',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'credit-ledger-trial-grant-check',
    description: 'Check if trial grant already exists for user (idempotency)',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [
      { field: 'userId', op: '==', valueType: 'string' },
      { field: 'reason', op: '==', valueType: 'string' },
    ],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 96 },
    ],
    requiredIndex: 'creditLedger-userId-reason',
    owner: 'billing',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'users-paginated-by-name',
    description: 'Paginated scan of users by document ID for batch processing',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [{ field: '__name__', direction: 'asc' }],
    limit: undefined, // PAGE_SIZE at runtime
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 198 },
    ],
    requiredIndex: 'none: single-field __name__ is automatic',
    owner: 'scripts',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // PROVISIONING (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'provision-user-by-uid',
    description: 'Get user document by UID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 264 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 558 },
    ],
    requiredIndex: 'users-by-uid',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-workspace-by-id',
    description: 'Get workspace document by ID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'workspaces',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 266 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 560 },
    ],
    requiredIndex: 'workspaces-by-id',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-idempotency-key',
    description: 'Check idempotency key for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'idempotency',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 269 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 562 },
    ],
    requiredIndex: 'idempotency-by-key',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-ledger-create',
    description: 'Create ledger entry for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 418 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 594 },
    ],
    requiredIndex: 'creditLedger-create',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'legal-consent-user-get',
    description: 'Get user document for legal consent',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 140 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'legal-consents-subcollection',
    description: 'Get user consents subcollection',
    scope: 'COLLECTION_GROUP',
    collectionGroup: 'consents',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 124 },
    ],
    requiredIndex: 'consents-by-user',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'credit-ledger-trial-grant-check',
    description: 'Check if trial grant already exists for user (idempotency)',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [
      { field: 'userId', op: '==', valueType: 'string' },
      { field: 'reason', op: '==', valueType: 'string' },
    ],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 96 },
    ],
    requiredIndex: 'creditLedger-userId-reason',
    owner: 'billing',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'users-paginated-by-name',
    description: 'Paginated scan of users by document ID for batch processing',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [{ field: '__name__', direction: 'asc' }],
    limit: undefined, // PAGE_SIZE at runtime
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 198 },
    ],
    requiredIndex: 'none: single-field __name__ is automatic',
    owner: 'scripts',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // AUTH (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-delete-account',
    description: 'Delete user account from Firestore',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/delete-account/route.ts', line: 62 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-link-account-user-by-email',
    description: 'Find user by email during account linking',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/link-account/route.ts', line: 58 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-session-user-get',
    description: 'Get user document during session creation',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 43 },
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 120 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-signup-user-create',
    description: 'Create user document during signup',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/signup/route.ts', line: 118 },
    ],
    requiredIndex: 'users-create',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 45 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email-query',
    description: 'Query users by email during Google sync (limit 1)',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email-limit1',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'legal-consent-user-get',
    description: 'Get user document for legal consent',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 140 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'legal-consents-subcollection',
    description: 'Get user consents subcollection',
    scope: 'COLLECTION_GROUP',
    collectionGroup: 'consents',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 124 },
    ],
    requiredIndex: 'consents-by-user',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

] as const;
// ---------------------------------------------------------------------------
  // PROVISIONING (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'provision-user-by-uid',
    description: 'Get user document by UID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 264 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 558 },
    ],
    requiredIndex: 'users-by-uid',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-workspace-by-id',
    description: 'Get workspace document by ID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'workspaces',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 266 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 560 },
    ],
    requiredIndex: 'workspaces-by-id',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-idempotency-key',
    description: 'Check idempotency key for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'idempotency',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 269 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 562 },
    ],
    requiredIndex: 'idempotency-by-key',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-ledger-create',
    description: 'Create ledger entry for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 418 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 594 },
    ],
    requiredIndex: 'creditLedger-create',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'legal-consent-user-get',
    description: 'Get user document for legal consent',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 140 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'legal-consents-subcollection',
    description: 'Get user consents subcollection',
    scope: 'COLLECTION_GROUP',
    collectionGroup: 'consents',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 124 },
    ],
    requiredIndex: 'consents-by-user',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have sync-google-user-by-email entry)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-delete-account',
    description: 'Delete user account from Firestore',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/delete-account/route.ts', line: 62 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-link-account-user-by-email',
    description: 'Find user by email during account linking',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/link-account/route.ts', line: 58 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-session-user-get',
    description: 'Get user document during session creation',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 43 },
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 120 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-signup-user-create',
    description: 'Create user document during signup',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/signup/route.ts', line: 118 },
    ],
    requiredIndex: 'users-create',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 45 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email-query',
    description: 'Query users by email during Google sync (limit 1)',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email-limit1',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'legal-consent-user-get',
    description: 'Get user document for legal consent',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 140 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'legal-consents-subcollection',
    description: 'Get user consents subcollection',
    scope: 'COLLECTION_GROUP',
    collectionGroup: 'consents',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/legal/consent/route.ts', line: 124 },
    ],
    requiredIndex: 'consents-by-user',
    owner: 'legal',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist entries)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'repair-provision-trial-grant-check',
    description: 'Check if trial grant already exists for user (idempotency)',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [
      { field: 'userId', op: '==', valueType: 'string' },
      { field: 'reason', op: '==', valueType: 'string' },
    ],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 96 },
    ],
    requiredIndex: 'creditLedger-userId-reason',
    owner: 'billing',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'users-paginated-by-name',
    description: 'Paginated scan of users by document ID for batch processing',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [{ field: '__name__', direction: 'asc' }],
    limit: undefined,
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 198 },
    ],
    requiredIndex: 'none: single-field __name__ is automatic',
    owner: 'scripts',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)
// ---------------------------------------------------------------------------
  // PROVISIONING (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'provision-user-by-uid',
    description: 'Get user document by UID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 264 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 558 },
    ],
    requiredIndex: 'users-by-uid',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-workspace-by-id',
    description: 'Get workspace document by ID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'workspaces',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 266 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 560 },
    ],
    requiredIndex: 'workspaces-by-id',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-idempotency-key',
    description: 'Check idempotency key for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'idempotency',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 269 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 562 },
    ],
    requiredIndex: 'idempotency-by-key',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-ledger-create',
    description: 'Create ledger entry for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 418 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 594 },
    ],
    requiredIndex: 'creditLedger-create',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have sync-google-user-by-email entry)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-delete-account',
    description: 'Delete user account from Firestore',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/delete-account/route.ts', line: 62 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-link-account-user-by-email',
    description: 'Find user by email during account linking',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/link-account/route.ts', line: 58 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-session-user-get',
    description: 'Get user document during session creation',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 43 },
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 120 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-signup-user-create',
    description: 'Create user document during signup',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/signup/route.ts', line: 118 },
    ],
    requiredIndex: 'users-create',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 45 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email-query',
    description: 'Query users by email during Google sync (limit 1)',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email-limit1',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-delete-account',
    description: 'Delete user account from Firestore',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/delete-account/route.ts', line: 62 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-link-account-user-by-email',
    description: 'Find user by email during account linking',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/link-account/route.ts', line: 58 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-session-user-get',
    description: 'Get user document during session creation',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 43 },
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 120 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-signup-user-create',
    description: 'Create user document during signup',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/signup/route.ts', line: 118 },
    ],
    requiredIndex: 'users-create',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 45 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email-query',
    description: 'Query users by email during Google sync (limit 1)',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email-limit1',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'repair-provision-trial-grant-check',
    description: 'Check if trial grant already exists for user (idempotency)',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [
      { field: 'userId', op: '==', valueType: 'string' },
      { field: 'reason', op: '==', valueType: 'string' },
    ],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 96 },
    ],
    requiredIndex: 'creditLedger-userId-reason',
    owner: 'billing',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'users-paginated-by-name',
    description: 'Paginated scan of users by document ID for batch processing',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [{ field: '__name__', direction: 'asc' }],
    limit: undefined,
    usedBy: [
      { file: 'apps/web/scripts/repair-provision.ts', line: 198 },
    ],
    requiredIndex: 'none: single-field __name__ is automatic',
    owner: 'scripts',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

// ---------------------------------------------------------------------------
  // PROVISIONING (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'provision-user-by-uid',
    description: 'Get user document by UID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 264 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 558 },
    ],
    requiredIndex: 'users-by-uid',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-workspace-by-id',
    description: 'Get workspace document by ID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'workspaces',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 266 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 560 },
    ],
    requiredIndex: 'workspaces-by-id',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-idempotency-key',
    description: 'Check idempotency key for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'idempotency',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 269 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 562 },
    ],
    requiredIndex: 'idempotency-by-key',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-ledger-create',
    description: 'Create ledger entry for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 418 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 594 },
    ],
    requiredIndex: 'creditLedger-create',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have sync-google-user-by-email entry)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-delete-account',
    description: 'Delete user account from Firestore',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/delete-account/route.ts', line: 62 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-link-account-user-by-email',
    description: 'Find user by email during account linking',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/link-account/route.ts', line: 58 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-session-user-get',
    description: 'Get user document during session creation',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 43 },
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 120 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-signup-user-create',
    description: 'Create user document during signup',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/signup/route.ts', line: 118 },
    ],
    requiredIndex: 'users-create',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 45 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email-query',
    description: 'Query users by email during Google sync (limit 1)',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email-limit1',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

// ---------------------------------------------------------------------------
  // PROVISIONING (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'provision-user-by-uid',
    description: 'Get user document by UID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 264 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 558 },
    ],
    requiredIndex: 'users-by-uid',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-workspace-by-id',
    description: 'Get workspace document by ID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'workspaces',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 266 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 560 },
    ],
    requiredIndex: 'workspaces-by-id',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-idempotency-key',
    description: 'Check idempotency key for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'idempotency',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 269 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 562 },
    ],
    requiredIndex: 'idempotency-by-key',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-ledger-create',
    description: 'Create ledger entry for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 418 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 594 },
    ],
    requiredIndex: 'creditLedger-create',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have sync-google-user-by-email entry)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-delete-account',
    description: 'Delete user account from Firestore',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/delete-account/route.ts', line: 62 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-link-account-user-by-email',
    description: 'Find user by email during account linking',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/link-account/route.ts', line: 58 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-session-user-get',
    description: 'Get user document during session creation',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 43 },
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 120 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-signup-user-create',
    description: 'Create user document during signup',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/signup/route.ts', line: 118 },
    ],
    requiredIndex: 'users-create',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 45 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email-query',
    description: 'Query users by email during Google sync (limit 1)',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email-limit1',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

// ---------------------------------------------------------------------------
  // PROVISIONING (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'provision-user-by-uid',
    description: 'Get user document by UID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 264 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 558 },
    ],
    requiredIndex: 'users-by-uid',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-workspace-by-id',
    description: 'Get workspace document by ID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'workspaces',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 266 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 560 },
    ],
    requiredIndex: 'workspaces-by-id',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-idempotency-key',
    description: 'Check idempotency key for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'idempotency',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 269 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 562 },
    ],
    requiredIndex: 'idempotency-by-key',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-ledger-create',
    description: 'Create ledger entry for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 418 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 594 },
    ],
    requiredIndex: 'creditLedger-create',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have sync-google-user-by-email entry)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-delete-account',
    description: 'Delete user account from Firestore',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/delete-account/route.ts', line: 62 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-link-account-user-by-email',
    description: 'Find user by email during account linking',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/link-account/route.ts', line: 58 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-session-user-get',
    description: 'Get user document during session creation',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 43 },
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 120 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-signup-user-create',
    description: 'Create user document during signup',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/signup/route.ts', line: 118 },
    ],
    requiredIndex: 'users-create',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 45 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email-query',
    description: 'Query users by email during Google sync (limit 1)',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email-limit1',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

// ---------------------------------------------------------------------------
  // PROVISIONING (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  {
    id: 'provision-user-by-uid',
    description: 'Get user document by UID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 264 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 558 },
    ],
    requiredIndex: 'users-by-uid',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-workspace-by-id',
    description: 'Get workspace document by ID during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'workspaces',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 266 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 560 },
    ],
    requiredIndex: 'workspaces-by-id',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-idempotency-key',
    description: 'Check idempotency key for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'idempotency',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 269 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 562 },
    ],
    requiredIndex: 'idempotency-by-key',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'provision-ledger-create',
    description: 'Create ledger entry for trial grant during provisioning',
    scope: 'COLLECTION',
    collectionGroup: 'creditLedger',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'apps/web/src/server/auth/provision.ts', line: 418 },
      { file: 'apps/web/src/server/auth/provision.ts', line: 594 },
    ],
    requiredIndex: 'creditLedger-create',
    owner: 'provisioning',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH SYNC (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have sync-google-user-by-email entry)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-delete-account',
    description: 'Delete user account from Firestore',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/delete-account/route.ts', line: 62 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-link-account-user-by-email',
    description: 'Find user by email during account linking',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/link-account/route.ts', line: 58 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-session-user-get',
    description: 'Get user document during session creation',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 43 },
      { file: 'waitlist-validator/src/app/api/auth/session/route.ts', line: 120 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-signup-user-create',
    description: 'Create user document during signup',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/signup/route.ts', line: 118 },
    ],
    requiredIndex: 'users-create',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email',
    description: 'Find existing user by email during Google sign-in sync',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 45 },
    ],
    requiredIndex: 'users-by-email',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },
  {
    id: 'auth-sync-google-user-by-email-query',
    description: 'Query users by email during Google sync (limit 1)',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: 'email', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/app/api/auth/sync-google/route.ts', line: 71 },
    ],
    requiredIndex: 'users-email-limit1',
    owner: 'auth',
    isLiveWaitlist: false,
    isServerOnly: true,
  },

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // REPAIR SCRIPTS (Server Admin SDK — apps/web)
  // ---------------------------------------------------------------------------
  // (already have credit-ledger-trial-grant-check and users-paginated-by-name)

  // ---------------------------------------------------------------------------
  // AUTH CONTEXT (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  {
    id: 'auth-context-user-get',
    description: 'Get current user document for auth context',
    scope: 'COLLECTION',
    collectionGroup: 'users',
    filters: [{ field: '__name__', op: '==', valueType: 'string' }],
    orderBy: [],
    limit: 1,
    usedBy: [
      { file: 'waitlist-validator/src/context/AuthContext.tsx', line: 123 },
    ],
    requiredIndex: 'users-by-id',
    owner: 'auth',
    isLiveWaitlist: true,
    isServerOnly: false,
  },

  // ---------------------------------------------------------------------------
  // WAITLIST (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have waitlist-duplicate-check, waitlist-admin-list)

  // ---------------------------------------------------------------------------
  // VIEWS (Client SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have views-admin-list)

  // ---------------------------------------------------------------------------
  // LEGAL CONSENT (Server Admin SDK — waitlist-validator)
  // ---------------------------------------------------------------------------
  // (already have legal-consent-user-get, legal-consents-subcollection)

] as const;

// ============================================================================
// HELPERS
// ============================================================================

export function getCatalogEntry(id: string): Readonly<QueryCatalogEntry> | undefined {
  return QUERY_CATALOG.find(e => e.id === id);
}

export function getEntriesByCollection(collectionGroup: string): ReadonlyArray<QueryCatalogEntry> {
  return QUERY_CATALOG.filter(e => e.collectionGroup === collectionGroup);
}

export function getLiveWaitlistEntries(): ReadonlyArray<QueryCatalogEntry> {
  return QUERY_CATALOG.filter(e => e.isLiveWaitlist);
}

export function getClientOnlyEntries(): ReadonlyArray<QueryCatalogEntry> {
  return QUERY_CATALOG.filter(e => !e.isServerOnly);
}

export function getServerOnlyEntries(): ReadonlyArray<QueryCatalogEntry> {
  return QUERY_CATALOG.filter(e => e.isServerOnly);
}

export function getEntriesNeedingIndex(): ReadonlyArray<QueryCatalogEntry> {
  return QUERY_CATALOG.filter(e => !e.requiredIndex.startsWith('none:'));
}