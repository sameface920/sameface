/**
 * Declarative Access Matrix — Single Source of Truth for Rules Testing.
 *
 * Each row defines: (collection path pattern, operation) → expected result per actor.
 * The test runner generates one test per cell.
 * This same table generates docs/security/rules-matrix.md.
 */

import { TENANT, UID, ActorKey } from '../fixtures/actors';

// ============================================================================
// ACTOR GROUPS (for readability)
// ============================================================================

const ACTOR_GROUPS = {
  // By tenant membership
  'A-active': ['A-owner', 'A-admin', 'A-editor', 'A-viewer'] as ActorKey[],
  'A-admin+': ['A-owner', 'A-admin'] as ActorKey[],
  'A-editor+': ['A-owner', 'A-admin', 'A-editor'] as ActorKey[],
  'A-removed': ['A-removed'] as ActorKey[],
  'A-invited': ['A-invited'] as ActorKey[],

  'B-active': ['B-owner', 'B-admin', 'B-editor', 'B-viewer'] as ActorKey[],
  'B-admin+': ['B-owner', 'B-admin'] as ActorKey[],
  'B-editor+': ['B-owner', 'B-admin', 'B-editor'] as ActorKey[],
  'B-removed': ['B-removed'] as ActorKey[],
  'B-invited': ['B-invited'] as ActorKey[],

  // Cross-tenant
  'multi': ['multi-A-owner-B-viewer'] as ActorKey[],
  'multi2': ['multi2-A-removed-B-active'] as ActorKey[],

  // Special
  'no-workspace': ['no-workspace'] as ActorKey[],
  'deleted-user': ['deleted-user'] as ActorKey[],
  'impersonator': ['impersonator'] as ActorKey[],
  'unauth': ['unauth'] as ActorKey[], // Special key for unauthenticated
} as const;

// All actors that can be tested
export const ALL_ACTORS = [
  'A-owner', 'A-admin', 'A-editor', 'A-viewer', 'A-removed', 'A-invited',
  'B-owner', 'B-admin', 'B-editor', 'B-viewer', 'B-removed', 'B-invited',
  'multi-A-owner-B-viewer', 'multi2-A-removed-B-active',
  'no-workspace', 'deleted-user', 'impersonator', 'unauth',
] as const;

// ============================================================================
// OPERATIONS
// ============================================================================

export type Operation = 'get' | 'list' | 'create' | 'update' | 'delete';

export const OPERATIONS: Operation[] = ['get', 'list', 'create', 'update', 'delete'];

// ============================================================================
// ACCESS DECISION
// ============================================================================

export type AccessDecision = 'ALLOW' | 'DENY' | 'CONDITIONAL';

// ============================================================================
// MATRIX ROW DEFINITION
// ============================================================================

export interface MatrixRow {
  collection: string;           // Collection path pattern (e.g., "workspaces/{ws}/characters/{charId}")
  description: string;          // Human-readable description
  operations: Partial<Record<Operation, Record<ActorKey, AccessDecision>>>;
  // If CONDITIONAL, the condition is checked at runtime (e.g., "actor is active member of ws")
  // For now we use ALLOW/DENY with the understanding that some depend on runtime state
}

// ============================================================================
// HELPER: Build decision map for all actors
// ============================================================================

function denyAll(): Record<ActorKey, AccessDecision> {
  const result = {} as Record<ActorKey, AccessDecision>;
  for (const a of ALL_ACTORS) result[a] = 'DENY';
  return result;
}

function allowFor(actors: ActorKey[]): Record<ActorKey, AccessDecision> {
  const result = denyAll();
  for (const a of actors) result[a] = 'ALLOW';
  return result;
}

function allowActiveMembersOf(tenant: 'A' | 'B'): Record<ActorKey, AccessDecision> {
  const result = denyAll();
  const active = ['A-owner', 'A-admin', 'A-editor', 'A-viewer', 'B-owner', 'B-admin', 'B-editor', 'B-viewer',
    'multi-A-owner-B-viewer', 'multi2-A-removed-B-active'];
  for (const a of active) {
    const actorTenant = a.startsWith('A-') || a.startsWith('multi-A') ? 'A' :
                        a.startsWith('B-') || a.startsWith('multi2') ? 'B' : null;
    if (actorTenant === tenant) result[a] = 'ALLOW';
  }
  return result;
}

function allowAdminsOf(tenant: 'A' | 'B'): Record<ActorKey, AccessDecision> {
  const result = denyAll();
  const admins = tenant === 'A' ? ['A-owner', 'A-admin', 'multi-A-owner-B-viewer'] :
                      ['B-owner', 'B-admin'];
  for (const a of admins) result[a] = 'ALLOW';
  return result;
}

function allowEditorsOf(tenant: 'A' | 'B'): Record<ActorKey, AccessDecision> {
  const result = denyAll();
  const editors = tenant === 'A' ? ['A-owner', 'A-admin', 'A-editor', 'multi-A-owner-B-viewer'] :
                       ['B-owner', 'B-admin', 'B-editor', 'multi2-A-removed-B-active'];
  for (const a of editors) result[a] = 'ALLOW';
  return result;
}

function allowOwnerOnly(tenant: 'A' | 'B'): Record<ActorKey, AccessDecision> {
  const result = denyAll();
  const owner = tenant === 'A' ? 'A-owner' : 'B-owner';
  result[owner] = 'ALLOW';
  return result;
}

function allowSelfOnly(actorKey: ActorKey): Record<ActorKey, AccessDecision> {
  const result = denyAll();
  result[actorKey] = 'ALLOW';
  return result;
}

// ============================================================================
// THE ACCESS MATRIX
// ============================================================================

export const ACCESS_MATRIX: MatrixRow[] = [
  // ============================================================
  // USERS
  // ============================================================
  {
    collection: 'users/{uid}',
    description: 'User documents - owner read/update only',
    operations: {
      get: {
        ...denyAll(),
        'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'ALLOW', 'A-invited': 'ALLOW',
        'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'ALLOW', 'B-invited': 'ALLOW',
        'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW',
        'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY',
      },
      list: denyAll(),
      create: denyAll(),
      update: {
        ...denyAll(),
        'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'ALLOW', 'A-invited': 'ALLOW',
        'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'ALLOW', 'B-invited': 'ALLOW',
        'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW',
        'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY',
      },
      delete: denyAll(),
    },
  },

  {
    collection: 'users/{uid}/consents/{consentId}',
    description: 'User consent subcollection - owner read only',
    operations: {
      get: { ...denyAll(), 'A-owner': 'ALLOW', 'B-owner': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      list: { ...denyAll(), 'A-owner': 'ALLOW', 'B-owner': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      create: denyAll(),
      update: denyAll(),
      delete: denyAll(),
    },
  },

  {
    collection: 'users/{uid}/notifications/{notifId}',
    description: 'User notifications - owner read/list, update readAt only',
    operations: {
      get: { ...denyAll(), 'A-owner': 'ALLOW', 'B-owner': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      list: { ...denyAll(), 'A-owner': 'ALLOW', 'B-owner': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      create: denyAll(),
      update: { ...denyAll(), 'A-owner': 'ALLOW', 'B-owner': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      delete: denyAll(),
    },
  },

  // ============================================================
  // WORKSPACES
  // ============================================================
  {
    collection: 'workspaces/{ws}',
    description: 'Workspace documents - active members read, admin+ update name',
    operations: {
      get: allowActiveMembersOf('A'),
      list: denyAll(),
      create: denyAll(),
      update: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW' },
      delete: denyAll(),
    },
  },

  {
    collection: 'workspaces/{ws}/members/{memberId}',
    description: 'Workspace members - active members read/list, no client writes',
    operations: {
      get: allowActiveMembersOf('A'),
      list: allowActiveMembersOf('A'),
      create: denyAll(),
      update: denyAll(),
      delete: denyAll(),
    },
  },

  // ============================================================
  // CHARACTERS
  // ============================================================
  {
    collection: 'workspaces/{ws}/characters/{charId}',
    description: 'Characters - viewer+ read, editor+ create/update, admin delete',
    operations: {
      get: allowActiveMembersOf('A'),
      list: allowActiveMembersOf('A'),
      create: allowEditorsOf('A'),
      update: allowEditorsOf('A'),
      delete: allowAdminsOf('A'),
    },
  },

  {
    collection: 'workspaces/{ws}/characters/{charId}/profileVersions/{version}',
    description: 'Character profile versions - read only, no client writes',
    operations: {
      get: allowActiveMembersOf('A'),
      list: allowActiveMembersOf('A'),
      create: denyAll(),
      update: denyAll(),
      delete: denyAll(),
    },
  },

  // ============================================================
  // SERIES
  // ============================================================
  {
    collection: 'workspaces/{ws}/series/{seriesId}',
    description: 'Series - viewer+ read, editor+ create/update, admin delete',
    operations: {
      get: allowActiveMembersOf('A'),
      list: allowActiveMembersOf('A'),
      create: allowEditorsOf('A'),
      update: allowEditorsOf('A'),
      delete: allowAdminsOf('A'),
    },
  },

  // ============================================================
  // PROJECTS
  // ============================================================
  {
    collection: 'workspaces/{ws}/projects/{projectId}',
    description: 'Projects - viewer+ read, editor+ create/update (draft/archived only), admin delete',
    operations: {
      get: allowActiveMembersOf('A'),
      list: allowActiveMembersOf('A'),
      create: allowEditorsOf('A'),
      update: allowEditorsOf('A'),
      delete: allowAdminsOf('A'),
    },
  },

  {
    collection: 'workspaces/{ws}/projects/{projectId}/scenes/{sceneId}',
    description: 'Scenes - viewer+ read, editor+ create/update/delete',
    operations: {
      get: allowActiveMembersOf('A'),
      list: allowActiveMembersOf('A'),
      create: allowEditorsOf('A'),
      update: allowEditorsOf('A'),
      delete: allowEditorsOf('A'),
    },
  },

  // ============================================================
  // TOP-LEVEL WORKSPACE-SCOPED COLLECTIONS
  // ============================================================
  {
    collection: 'assets/{assetId}',
    description: 'Assets - workspace members read, no client writes',
    operations: {
      get: allowActiveMembersOf('A'),
      list: denyAll(), // Queried via workspace-scoped queries
      create: denyAll(),
      update: denyAll(),
      delete: denyAll(),
    },
  },

  {
    collection: 'jobs/{jobId}',
    description: 'Jobs - workspace members read, no client writes',
    operations: {
      get: allowActiveMembersOf('A'),
      list: denyAll(),
      create: denyAll(),
      update: denyAll(),
      delete: denyAll(),
    },
  },

  {
    collection: 'creditLedger/{entryId}',
    description: 'Credit ledger - admin only read, no client writes',
    operations: {
      get: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW' },
      list: denyAll(),
      create: denyAll(),
      update: denyAll(),
      delete: denyAll(),
    },
  },

  // ============================================================
  // SERVER-ONLY COLLECTIONS
  // ============================================================
  {
    collection: 'auditLogs/{logId}',
    description: 'Audit logs - no client access',
    operations: {
      get: denyAll(), list: denyAll(), create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },
  {
    collection: 'idempotency/{id}',
    description: 'Idempotency keys - no client access',
    operations: {
      get: denyAll(), list: denyAll(), create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },
  {
    collection: 'stripeEvents/{id}',
    description: 'Stripe events - no client access',
    operations: {
      get: denyAll(), list: denyAll(), create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },
  {
    collection: 'moderationCases/{id}',
    description: 'Moderation cases - no client access',
    operations: {
      get: denyAll(), list: denyAll(), create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },

  // ============================================================
  // LIVE COLLECTIONS (waitlist-validator has own rules)
  // ============================================================
  {
    collection: 'waitlist/{email}',
    description: 'Waitlist - DENIED in main app (Admin SDK only). waitlist-validator has separate rules.',
    operations: {
      get: denyAll(), list: denyAll(), create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },
  {
    collection: 'views/{id}',
    description: 'Page views - DENIED in main app (Admin SDK only). waitlist-validator has separate rules.',
    operations: {
      get: denyAll(), list: denyAll(), create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },

  // ============================================================
  // GLOBAL CATALOGS
  // ============================================================
  {
    collection: 'voices/{voiceId}',
    description: 'Voices catalog - signed-in users read',
    operations: {
      get: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'ALLOW', 'A-invited': 'ALLOW', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'ALLOW', 'B-invited': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      list: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'ALLOW', 'A-invited': 'ALLOW', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'ALLOW', 'B-invited': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },
  {
    collection: 'templates/{templateId}',
    description: 'Templates catalog - signed-in users read',
    operations: {
      get: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'ALLOW', 'A-invited': 'ALLOW', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'ALLOW', 'B-invited': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      list: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'ALLOW', 'A-invited': 'ALLOW', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'ALLOW', 'B-invited': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },
  {
    collection: 'plans/{planId}',
    description: 'Plans catalog - signed-in users read',
    operations: {
      get: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'ALLOW', 'A-invited': 'ALLOW', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'ALLOW', 'B-invited': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      list: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'ALLOW', 'A-invited': 'ALLOW', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'ALLOW', 'B-invited': 'ALLOW', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'ALLOW', 'deleted-user': 'DENY', 'impersonator': 'ALLOW', 'unauth': 'DENY' },
      create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },

  // ============================================================
  // COLLECTION GROUP
  // ============================================================
  {
    collection: '{path=**}/members/{memberId}',
    description: 'Collection group members - own membership only',
    operations: {
      get: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'DENY', 'A-invited': 'DENY', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'DENY', 'B-invited': 'DENY', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'DENY', 'deleted-user': 'DENY', 'impersonator': 'DENY', 'unauth': 'DENY' },
      list: { ...denyAll(), 'A-owner': 'ALLOW', 'A-admin': 'ALLOW', 'A-editor': 'ALLOW', 'A-viewer': 'ALLOW', 'A-removed': 'DENY', 'A-invited': 'DENY', 'B-owner': 'ALLOW', 'B-admin': 'ALLOW', 'B-editor': 'ALLOW', 'B-viewer': 'ALLOW', 'B-removed': 'DENY', 'B-invited': 'DENY', 'multi-A-owner-B-viewer': 'ALLOW', 'multi2-A-removed-B-active': 'ALLOW', 'no-workspace': 'DENY', 'deleted-user': 'DENY', 'impersonator': 'DENY', 'unauth': 'DENY' },
      create: denyAll(), update: denyAll(), delete: denyAll(),
    },
  },
];

// ============================================================================
// DRIFT GUARDS
// ============================================================================

/**
 * Validates that every matrix row has all operations defined for all actors.
 * Run as a test to catch missing cells.
 */
export function validateMatrixCoverage(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  for (const row of ACCESS_MATRIX) {
    for (const op of OPERATIONS) {
      const decisions = row.operations[op];
      if (!decisions) {
        errors.push(`Row "${row.collection}" missing operation "${op}"`);
        continue;
      }
      for (const actor of ALL_ACTORS) {
        if (!(actor in decisions)) {
          errors.push(`Row "${row.collection}" op "${op}" missing decision for actor "${actor}"`);
        }
        const decision = decisions[actor];
        if (decision !== 'ALLOW' && decision !== 'DENY' && decision !== 'CONDITIONAL') {
          errors.push(`Row "${row.collection}" op "${op}" actor "${actor}" has invalid decision: ${decision}`);
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Generates markdown table for docs/security/rules-matrix.md
 */
export function generateMatrixMarkdown(): string {
  let md = '# Firestore Rules Access Matrix\n\n';
  md += 'Generated from `matrix/access-matrix.ts` — do not edit manually.\n\n';

  for (const row of ACCESS_MATRIX) {
    md += `## ${row.collection}\n\n`;
    md += `${row.description}\n\n`;
    md += '| Actor | Get | List | Create | Update | Delete |\n';
    md += '|-------|-----|------|--------|--------|--------|\n';

    for (const actor of ALL_ACTORS) {
      const cells = OPERATIONS.map(op => {
        const decision = row.operations[op]?.[actor] ?? 'MISSING';
        const icon = decision === 'ALLOW' ? '✅' : decision === 'DENY' ? '❌' : decision === 'CONDITIONAL' ? '⚠️' : '❓';
        return `${icon} ${decision}`;
      });
      md += `| ${actor} | ${cells.join(' | ')} |\n`;
    }
    md += '\n';
  }

  return md;
}