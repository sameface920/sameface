/**
 * Actors and authentication contexts for cross-tenant rules testing.
 * All IDs use readable patterns: ws-A, ws-B, ws-C, uid-A-owner, etc.
 */

import { RulesTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { getFirestore, type Firestore } from 'firebase/firestore';

// ============================================================================
// TENANT & WORKSPACE IDs
// ============================================================================

export const TENANT = {
  A: 'ws-A',
  B: 'ws-B',
  C: 'ws-C-deleted',
} as const;

export type TenantId = typeof TENANT[keyof typeof TENANT];

// ============================================================================
// USER/ACTOR IDs
// ============================================================================

export const UID = {
  // Tenant A actors
  'A-owner': 'uid-A-owner',
  'A-admin': 'uid-A-admin',
  'A-editor': 'uid-A-editor',
  'A-viewer': 'uid-A-viewer',
  'A-removed': 'uid-A-removed',
  'A-invited': 'uid-A-invited',

  // Tenant B actors
  'B-owner': 'uid-B-owner',
  'B-admin': 'uid-B-admin',
  'B-editor': 'uid-B-editor',
  'B-viewer': 'uid-B-viewer',
  'B-removed': 'uid-B-removed',
  'B-invited': 'uid-B-invited',

  // Cross-tenant actors
  'multi-A-owner-B-viewer': 'uid-multi-A-owner-B-viewer',
  'multi2-A-removed-B-active': 'uid-multi2-A-removed-B-active',

  // Special actors
  'no-workspace': 'uid-no-workspace',
  'deleted-user': 'uid-deleted-user',
  'impersonator': 'uid-impersonator', // token has fake claims
} as const;

export type ActorKey = keyof typeof UID;

// ============================================================================
// ACTOR DEFINITIONS WITH METADATA
// ============================================================================

export interface ActorDef {
  key: ActorKey;
  uid: string;
  roles: Record<TenantId, 'owner' | 'admin' | 'editor' | 'viewer' | 'removed' | 'invited' | 'none'>;
  customClaims?: Record<string, unknown>;
  description: string;
}

export const ACTORS: ActorDef[] = [
  // Tenant A - owner
  {
    key: 'A-owner',
    uid: UID['A-owner'],
    roles: { 'ws-A': 'owner', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    description: 'Owner of tenant A',
  },
  // Tenant A - admin
  {
    key: 'A-admin',
    uid: UID['A-admin'],
    roles: { 'ws-A': 'admin', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    description: 'Admin of tenant A',
  },
  // Tenant A - editor
  {
    key: 'A-editor',
    uid: UID['A-editor'],
    roles: { 'ws-A': 'editor', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    description: 'Editor of tenant A',
  },
  // Tenant A - viewer
  {
    key: 'A-viewer',
    uid: UID['A-viewer'],
    roles: { 'ws-A': 'viewer', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    description: 'Viewer of tenant A',
  },
  // Tenant A - removed
  {
    key: 'A-removed',
    uid: UID['A-removed'],
    roles: { 'ws-A': 'removed', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    description: 'Removed from tenant A',
  },
  // Tenant A - invited (not active)
  {
    key: 'A-invited',
    uid: UID['A-invited'],
    roles: { 'ws-A': 'invited', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    description: 'Invited to tenant A but not yet active',
  },

  // Tenant B - owner
  {
    key: 'B-owner',
    uid: UID['B-owner'],
    roles: { 'ws-A': 'none', 'ws-B': 'owner', 'ws-C-deleted': 'none' },
    description: 'Owner of tenant B',
  },
  // Tenant B - admin
  {
    key: 'B-admin',
    uid: UID['B-admin'],
    roles: { 'ws-A': 'none', 'ws-B': 'admin', 'ws-C-deleted': 'none' },
    description: 'Admin of tenant B',
  },
  // Tenant B - editor
  {
    key: 'B-editor',
    uid: UID['B-editor'],
    roles: { 'ws-A': 'none', 'ws-B': 'editor', 'ws-C-deleted': 'none' },
    description: 'Editor of tenant B',
  },
  // Tenant B - viewer
  {
    key: 'B-viewer',
    uid: UID['B-viewer'],
    roles: { 'ws-A': 'none', 'ws-B': 'viewer', 'ws-C-deleted': 'none' },
    description: 'Viewer of tenant B',
  },
  // Tenant B - removed
  {
    key: 'B-removed',
    uid: UID['B-removed'],
    roles: { 'ws-A': 'none', 'ws-B': 'removed', 'ws-C-deleted': 'none' },
    description: 'Removed from tenant B',
  },
  // Tenant B - invited
  {
    key: 'B-invited',
    uid: UID['B-invited'],
    roles: { 'ws-A': 'none', 'ws-B': 'invited', 'ws-C-deleted': 'none' },
    description: 'Invited to tenant B but not yet active',
  },

  // Cross-tenant: Owner in A, Viewer in B
  {
    key: 'multi-A-owner-B-viewer',
    uid: UID['multi-A-owner-B-viewer'],
    roles: { 'ws-A': 'owner', 'ws-B': 'viewer', 'ws-C-deleted': 'none' },
    description: 'Owner in A, Viewer in B',
  },

  // Cross-tenant: Removed in A, Active (editor) in B
  {
    key: 'multi2-A-removed-B-active',
    uid: UID['multi2-A-removed-B-active'],
    roles: { 'ws-A': 'removed', 'ws-B': 'editor', 'ws-C-deleted': 'none' },
    description: 'Removed in A, Editor in B',
  },

  // No workspace
  {
    key: 'no-workspace',
    uid: UID['no-workspace'],
    roles: { 'ws-A': 'none', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    description: 'Signed in but no workspace membership',
  },

  // Deleted user
  {
    key: 'deleted-user',
    uid: UID['deleted-user'],
    roles: { 'ws-A': 'none', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    description: 'User document has deletedAt set',
  },

  // Impersonator - token has fake custom claims
  {
    key: 'impersonator',
    uid: UID['impersonator'],
    roles: { 'ws-A': 'none', 'ws-B': 'none', 'ws-C-deleted': 'none' },
    customClaims: { admin: true, role: 'owner', workspaceId: 'ws-A' },
    description: 'Token carries fake admin/owner claims',
  },
];

// ============================================================================
// HELPERS
// ============================================================================

export function getActorDef(key: ActorKey): ActorDef {
  const actor = ACTORS.find(a => a.key === key);
  if (!actor) throw new Error(`Unknown actor: ${key}`);
  return actor;
}

export function getRole(actorKey: ActorKey, tenantId: TenantId): string {
  return getActorDef(actorKey).roles[tenantId];
}

export function isActiveMember(actorKey: ActorKey, tenantId: TenantId): boolean {
  const role = getRole(actorKey, tenantId);
  return role === 'owner' || role === 'admin' || role === 'editor' || role === 'viewer';
}

export function canEdit(actorKey: ActorKey, tenantId: TenantId): boolean {
  const role = getRole(actorKey, tenantId);
  return role === 'owner' || role === 'admin' || role === 'editor';
}

export function isAdminOf(actorKey: ActorKey, tenantId: TenantId): boolean {
  const role = getRole(actorKey, tenantId);
  return role === 'owner' || role === 'admin';
}

// ============================================================================
// AUTH CONTEXT HELPERS
// ============================================================================

export interface AuthContexts {
  unauth: Firestore;
  actors: Record<ActorKey, Firestore>;
}

export function createAuthContexts(env: RulesTestEnvironment): AuthContexts {
  const contexts: Record<string, Firestore> = {};

  // Unauthenticated
  contexts.unauth = env.unauthenticatedContext().firestore();

  // Each actor
  for (const actor of ACTORS) {
    const authOptions: { uid: string; claims?: Record<string, unknown> } = { uid: actor.uid };
    if (actor.customClaims) {
      authOptions.claims = actor.customClaims;
    }
    contexts[actor.key] = env.authenticatedContext(authOptions).firestore();
  }

  return contexts as AuthContexts;
}

// ============================================================================
// PATH BUILDERS (never hand-type paths)
// ============================================================================

export function wsPath(tenant: TenantId): string {
  return `workspaces/${tenant}`;
}

export function memberPath(tenant: TenantId, actorKey: ActorKey): string {
  return `workspaces/${tenant}/members/${UID[actorKey]}`;
}

export function userPath(actorKey: ActorKey): string {
  return `users/${UID[actorKey]}`;
}

export function characterPath(tenant: TenantId, charId: string): string {
  return `workspaces/${tenant}/characters/${charId}`;
}

export function profileVersionPath(tenant: TenantId, charId: string, version: string): string {
  return `workspaces/${tenant}/characters/${charId}/profileVersions/${version}`;
}

export function seriesPath(tenant: TenantId, seriesId: string): string {
  return `workspaces/${tenant}/series/${seriesId}`;
}

export function projectPath(tenant: TenantId, projectId: string): string {
  return `workspaces/${tenant}/projects/${projectId}`;
}

export function scenePath(tenant: TenantId, projectId: string, sceneId: string): string {
  return `workspaces/${tenant}/projects/${projectId}/scenes/${sceneId}`;
}

export function assetPath(assetId: string): string {
  return `assets/${assetId}`;
}

export function jobPath(jobId: string): string {
  return `jobs/${jobId}`;
}

export function creditLedgerPath(entryId: string): string {
  return `creditLedger/${entryId}`;
}

export function waitlistPath(email: string): string {
  return `waitlist/${email}`;
}

export function viewsPath(viewId: string): string {
  return `views/${viewId}`;
}

export function voicePath(voiceId: string): string {
  return `voices/${voiceId}`;
}

export function templatePath(templateId: string): string {
  return `templates/${templateId}`;
}

export function planPath(planId: string): string {
  return `plans/${planId}`;
}

export function auditLogPath(logId: string): string {
  return `auditLogs/${logId}`;
}

export function idempotencyPath(id: string): string {
  return `idempotency/${id}`;
}

export function stripeEventPath(id: string): string {
  return `stripeEvents/${id}`;
}

export function moderationCasePath(id: string): string {
  return `moderationCases/${id}`;
}

export function notificationPath(actorKey: ActorKey, notifId: string): string {
  return `users/${UID[actorKey]}/notifications/${notifId}`;
}

export function consentPath(actorKey: ActorKey, consentId: string): string {
  return `users/${UID[actorKey]}/consents/${consentId}`;
}

// ============================================================================
// POSITIVE CONTROL WRAPPERS
// ============================================================================

export interface TestResult {
  allowed: boolean;
  error?: Error;
}

export async function expectAllowed(
  label: string,
  actorKey: ActorKey,
  op: () => Promise<void>,
  controlActorKey?: ActorKey
): Promise<TestResult> {
  // If control actor provided, run the same op as control first
  if (controlActorKey) {
    // This would need the actual test env to run - placeholder for pattern
    // The actual implementation is in the test files using the wrappers
  }

  try {
    await op();
    console.log(`  ✅ ${label} (${actorKey}): ALLOWED`);
    return { allowed: true };
  } catch (e) {
    console.log(`  ❌ ${label} (${actorKey}): DENIED (expected ALLOW)`);
    return { allowed: false, error: e as Error };
  }
}

export async function expectDenied(
  label: string,
  actorKey: ActorKey,
  op: () => Promise<void>,
  controlActorKey: ActorKey,
  controlOp: () => Promise<void>
): Promise<TestResult> {
  // FIRST: Run as control actor to prove the operation CAN succeed
  try {
    await controlOp();
    console.log(`  ✅ CONTROL (${controlActorKey}): ALLOWED`);
  } catch (e) {
    console.log(`  ⚠️  CONTROL (${controlActorKey}): DENIED - test setup issue!`);
    return { allowed: true, error: new Error(`Control failed: ${(e as Error).message}`) };
  }

  // THEN: Test the actual actor - must be denied
  try {
    await op();
    console.log(`  ❌ ${label} (${actorKey}): ALLOWED (expected DENY)`);
    return { allowed: true, error: new Error('Expected DENY but got ALLOW') };
  } catch {
    console.log(`  ✅ ${label} (${actorKey}): DENIED`);
    return { allowed: false };
  }
}

// Helper to wrap assertSucceeds/assertFails with tracing
export function traceAssertSucceeds(label: string, actorKey: ActorKey, promise: Promise<any>): Promise<any> {
  return promise
    .then(() => {
      console.log(`  ✅ ${label} (${actorKey}): SUCCEEDED`);
    })
    .catch((e) => {
      console.log(`  ❌ ${label} (${actorKey}): FAILED - ${e.message}`);
      throw e;
    });
}

export function traceAssertFails(label: string, actorKey: ActorKey, promise: Promise<any>): Promise<any> {
  return promise
    .then(() => {
      console.log(`  ❌ ${label} (${actorKey}): SUCCEEDED (expected FAIL)`);
      throw new Error('Expected assertion to fail but it succeeded');
    })
    .catch((e) => {
      if (e.message.includes('Expected assertion to fail')) throw e;
      console.log(`  ✅ ${label} (${actorKey}): FAILED as expected`);
    });
}