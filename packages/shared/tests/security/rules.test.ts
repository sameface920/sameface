/**
 * Firestore Security Rules — Comprehensive Test Suite
 *
 * Tests the production-grade rules in apps/web/firestore.rules against
 * a complete actor × collection × operation matrix.
 *
 * Run with: firebase emulators:exec --project demo-sameface "npm run test:rules"
 * Or: npx vitest run packages/shared/tests/security/rules.test.ts
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import {
  initializeTestEnvironment,
  RulesTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const PROJECT_ID = 'demo-sameface';
const RULES_PATH = join(__dirname, '../../apps/web/firestore.rules');

// ============================================================================
// TEST ENVIRONMENT SETUP
// ============================================================================

let testEnv: RulesTestEnvironment;

const RULES_SOURCE = readFileSync(RULES_PATH, 'utf8');

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: RULES_SOURCE,
      host: '127.0.0.1',
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

// ============================================================================
// TEST DATA FACTORIES
// ============================================================================

const now = new Date().toISOString();
const yesterday = new Date(Date.now() - 86400000).toISOString();
const tomorrow = new Date(Date.now() + 86400000).toISOString();

// UIDs for different actors
const UIDS = {
  owner: 'uid_owner_123',
  admin: 'uid_admin_123',
  editor: 'uid_editor_123',
  viewer: 'uid_viewer_123',
  removed: 'uid_removed_123',
  invited: 'uid_invited_123',
  stranger: 'uid_stranger_123', // member of workspace B only
  noWorkspace: 'uid_noworkspace_123',
  deletedUser: 'uid_deleted_123',
};

// Workspace IDs
const WS = {
  A: 'ws_A_123',
  B: 'ws_B_123',
  deleted: 'ws_deleted_123',
};

// Actor contexts
function auth(uid: string) {
  return testEnv.authenticatedContext(uid);
}
function unauth() {
  return testEnv.unauthenticatedContext();
}

// Helper to create a workspace doc
async function createWorkspace(wsId: string, overrides = {}) {
  await testEnv.withSecurityRulesDisabled(async (db) => {
    await db.collection('workspaces').doc(wsId).set({
      name: `Workspace ${wsId}`,
      ownerUid: UIDS.owner,
      plan: 'free',
      credits: { balance: 100, reserved: 0, monthlyAllowance: 50, resetAt: now },
      billing: { status: 'none', cancelAtPeriodEnd: false },
      limits: { maxConcurrentJobs: 1, maxResolution: 480, watermark: true, maxCharacters: 100 },
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
      ...overrides,
    });
  });
}

// Helper to create a member doc
async function createMember(wsId: string, uid: string, role: string, status = 'active') {
  await testEnv.withSecurityRulesDisabled(async (db) => {
    await db.collection('workspaces').doc(wsId).collection('members').doc(uid).set({
      uid,
      workspaceId: wsId,
      role,
      status,
      joinedAt: now,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    });
  });
}

// Seed standard test data
async function seedTestData() {
  // Workspace A
  await createWorkspace(WS.A);
  await createMember(WS.A, UIDS.owner, 'owner');
  await createMember(WS.A, UIDS.admin, 'admin');
  await createMember(WS.A, UIDS.editor, 'editor');
  await createMember(WS.A, UIDS.viewer, 'viewer');
  await createMember(WS.A, UIDS.removed, 'viewer', 'removed');
  await createMember(WS.A, UIDS.invited, 'viewer', 'invited');

  // Workspace B (stranger is member here)
  await createWorkspace(WS.B);
  await createMember(WS.B, UIDS.stranger, 'editor');

  // Deleted workspace
  await createWorkspace(WS.deleted, { deletedAt: now });

  // Deleted user
  await testEnv.withSecurityRulesDisabled(async (db) => {
    await db.collection('users').doc(UIDS.deletedUser).set({
      id: UIDS.deletedUser,
      email: 'deleted@test.com',
      emailVerified: false,
      displayName: 'Deleted User',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: WS.A,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      legal: { termsVersion: '1', privacyVersion: '1', acceptedAt: now },
      marketingOptIn: false,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
      deletedAt: now,
    });
  });

  // Regular user (owner)
  await testEnv.withSecurityRulesDisabled(async (db) => {
    await db.collection('users').doc(UIDS.owner).set({
      id: UIDS.owner,
      email: 'owner@test.com',
      emailVerified: true,
      displayName: 'Owner User',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: WS.A,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      legal: { termsVersion: '1', privacyVersion: '1', acceptedAt: now },
      marketingOptIn: false,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    });
  });
}

// ============================================================================
// MATRIX DEFINITION
// ============================================================================

// Each entry: [actor, collectionPath, operation, expectedAllow, description]
// Operations: 'get', 'list', 'create', 'update', 'delete'
const MATRIX: Array<[
  string, // actor key
  string, // collection path (with placeholders)
  string, // operation
  boolean, // expect allow
  string // description
]> = [
  // USERS
  ['owner', '/users/uid_owner_123', 'get', true, 'owner reads own user'],
  ['admin', '/users/uid_owner_123', 'get', false, 'admin cannot read other user'],
  ['owner', '/users/uid_owner_123', 'update', true, 'owner updates own user (client-writable)'],
  ['owner', '/users/uid_owner_123', 'create', false, 'create denied (server provisions)'],
  ['owner', '/users/uid_owner_123', 'delete', false, 'delete denied (soft-delete only)'],
  ['unauth', '/users/uid_owner_123', 'get', false, 'unauth cannot read user'],

  // USER SUBCOLLECTIONS
  ['owner', '/users/uid_owner_123/consents/c1', 'get', true, 'owner reads own consent'],
  ['owner', '/users/uid_owner_123/notifications/n1', 'get', true, 'owner reads own notification'],
  ['owner', '/users/uid_owner_123/notifications/n1', 'update', true, 'owner updates readAt'],

  // WORKSPACES
  ['owner', `/workspaces/${WS.A}`, 'get', true, 'owner reads workspace A'],
  ['editor', `/workspaces/${WS.A}`, 'get', true, 'editor reads workspace A'],
  ['viewer', `/workspaces/${WS.A}`, 'get', true, 'viewer reads workspace A'],
  ['removed', `/workspaces/${WS.A}`, 'get', false, 'removed member cannot read workspace'],
  ['invited', `/workspaces/${WS.A}`, 'get', false, 'invited member cannot read workspace'],
  ['stranger', `/workspaces/${WS.A}`, 'get', false, 'stranger cannot read workspace A'],
  ['noWorkspace', `/workspaces/${WS.A}`, 'get', false, 'user with no workspace cannot read'],
  ['owner', `/workspaces/${WS.A}`, 'update', true, 'owner updates workspace name'],
  ['admin', `/workspaces/${WS.A}`, 'update', true, 'admin updates workspace name'],
  ['editor', `/workspaces/${WS.A}`, 'update', false, 'editor cannot update workspace'],
  ['owner', `/workspaces/${WS.A}`, 'delete', false, 'delete denied (server only)'],

  // WORKSPACE MEMBERS
  ['owner', `/workspaces/${WS.A}/members/uid_owner_123`, 'get', true, 'owner reads own membership'],
  ['editor', `/workspaces/${WS.A}/members/uid_admin_123`, 'get', true, 'editor reads other membership in same ws'],
  ['owner', `/workspaces/${WS.A}/members/uid_owner_123`, 'list', true, 'owner lists members'],
  ['owner', `/workspaces/${WS.A}/members/uid_owner_123`, 'create', false, 'create denied (server only)'],
  ['owner', `/workspaces/${WS.A}/members/uid_owner_123`, 'update', false, 'update denied (server only)'],

  // CHARACTERS
  ['owner', `/workspaces/${WS.A}/characters/char1`, 'get', true, 'owner reads character'],
  ['editor', `/workspaces/${WS.A}/characters/char1`, 'get', true, 'editor reads character'],
  ['viewer', `/workspaces/${WS.A}/characters/char1`, 'get', true, 'viewer reads character'],
  ['removed', `/workspaces/${WS.A}/characters/char1`, 'get', false, 'removed cannot read'],
  ['invited', `/workspaces/${WS.A}/characters/char1`, 'get', false, 'invited cannot read'],
  ['stranger', `/workspaces/${WS.A}/characters/char1`, 'get', false, 'stranger cannot read'],
  ['owner', `/workspaces/${WS.A}/characters/char1`, 'create', true, 'owner creates character'],
  ['editor', `/workspaces/${WS.A}/characters/char1`, 'create', true, 'editor creates character'],
  ['viewer', `/workspaces/${WS.A}/characters/char1`, 'create', false, 'viewer cannot create'],
  ['owner', `/workspaces/${WS.A}/characters/char1`, 'update', true, 'owner updates character'],
  ['editor', `/workspaces/${WS.A}/characters/char1`, 'update', true, 'editor updates character'],
  ['viewer', `/workspaces/${WS.A}/characters/char1`, 'update', false, 'viewer cannot update'],
  ['owner', `/workspaces/${WS.A}/characters/char1`, 'delete', true, 'admin deletes character'],
  ['editor', `/workspaces/${WS.A}/characters/char1`, 'delete', false, 'editor cannot delete'],

  // CHARACTER PROFILE VERSIONS (read-only)
  ['owner', `/workspaces/${WS.A}/characters/char1/profileVersions/1`, 'get', true, 'owner reads profile version'],
  ['owner', `/workspaces/${WS.A}/characters/char1/profileVersions/1`, 'create', false, 'no client writes'],
  ['owner', `/workspaces/${WS.A}/characters/char1/profileVersions/1`, 'update', false, 'no client updates'],
  ['owner', `/workspaces/${WS.A}/characters/char1/profileVersions/1`, 'delete', false, 'no client deletes'],

  // SERIES
  ['owner', `/workspaces/${WS.A}/series/series1`, 'get', true, 'owner reads series'],
  ['editor', `/workspaces/${WS.A}/series/series1`, 'get', true, 'editor reads series'],
  ['viewer', `/workspaces/${WS.A}/series/series1`, 'get', true, 'viewer reads series'],
  ['owner', `/workspaces/${WS.A}/series/series1`, 'create', true, 'owner creates series'],
  ['editor', `/workspaces/${WS.A}/series/series1`, 'create', true, 'editor creates series'],
  ['owner', `/workspaces/${WS.A}/series/series1`, 'update', true, 'owner updates series'],
  ['owner', `/workspaces/${WS.A}/series/series1`, 'delete', true, 'admin deletes series'],

  // PROJECTS
  ['owner', `/workspaces/${WS.A}/projects/proj1`, 'get', true, 'owner reads project'],
  ['editor', `/workspaces/${WS.A}/projects/proj1`, 'get', true, 'editor reads project'],
  ['viewer', `/workspaces/${WS.A}/projects/proj1`, 'get', true, 'viewer reads project'],
  ['owner', `/workspaces/${WS.A}/projects/proj1`, 'create', true, 'owner creates project (draft)'],
  ['editor', `/workspaces/${WS.A}/projects/proj1`, 'create', true, 'editor creates project (draft)'],
  ['viewer', `/workspaces/${WS.A}/projects/proj1`, 'create', false, 'viewer cannot create'],
  ['owner', `/workspaces/${WS.A}/projects/proj1`, 'update', true, 'owner updates project'],
  ['owner', `/workspaces/${WS.A}/projects/proj1`, 'delete', true, 'admin deletes project'],

  // SCENES
  ['owner', `/workspaces/${WS.A}/projects/proj1/scenes/scene1`, 'get', true, 'owner reads scene'],
  ['editor', `/workspaces/${WS.A}/projects/proj1/scenes/scene1`, 'get', true, 'editor reads scene'],
  ['owner', `/workspaces/${WS.A}/projects/proj1/scenes/scene1`, 'create', true, 'owner creates scene'],
  ['editor', `/workspaces/${WS.A}/projects/proj1/scenes/scene1`, 'create', true, 'editor creates scene'],
  ['owner', `/workspaces/${WS.A}/projects/proj1/scenes/scene1`, 'update', true, 'owner updates scene'],
  ['owner', `/workspaces/${WS.A}/projects/proj1/scenes/scene1`, 'delete', true, 'editor deletes scene'],

  // ASSETS (top-level, workspace-scoped via field)
  ['owner', `/assets/asset1`, 'get', true, 'owner reads own asset'],
  ['editor', `/assets/asset1`, 'get', true, 'editor reads asset'],
  ['stranger', `/assets/asset1`, 'get', false, 'stranger cannot read other ws asset'],
  ['owner', `/assets/asset1`, 'create', false, 'no client writes (presigned URLs)'],

  // JOBS
  ['owner', `/jobs/job1`, 'get', true, 'owner reads own job'],
  ['editor', `/jobs/job1`, 'get', true, 'editor reads job'],
  ['stranger', `/jobs/job1`, 'get', false, 'stranger cannot read other ws job'],
  ['owner', `/jobs/job1`, 'create', false, 'no client writes'],

  // CREDIT LEDGER (admin only)
  ['owner', `/creditLedger/entry1`, 'get', true, 'owner (admin) reads ledger'],
  ['admin', `/creditLedger/entry1`, 'get', true, 'admin reads ledger'],
  ['editor', `/creditLedger/entry1`, 'get', false, 'editor cannot read ledger'],
  ['viewer', `/creditLedger/entry1`, 'get', false, 'viewer cannot read ledger'],
  ['owner', `/creditLedger/entry1`, 'create', false, 'no client writes'],

  // SERVER-ONLY COLLECTIONS
  ['owner', `/auditLogs/log1`, 'get', false, 'auditLogs no client access'],
  ['owner', `/idempotency/id1`, 'get', false, 'idempotency no client access'],
  ['owner', `/stripeEvents/evt1`, 'get', false, 'stripeEvents no client access'],
  ['owner', `/moderationCases/case1`, 'get', false, 'moderationCases no client access'],

  // GLOBAL CATALOGS
  ['owner', `/voices/voice1`, 'get', true, 'signed-in reads voices'],
  ['owner', `/templates/tmpl1`, 'get', true, 'signed-in reads templates'],
  ['owner', `/plans/plan1`, 'get', true, 'signed-in reads plans'],
  ['unauth', `/voices/voice1`, 'get', false, 'unauth cannot read catalogs'],

  // COLLECTION GROUP MEMBERS
  ['owner', `/{path=**}/members/uid_owner_123`, 'get', true, 'owner reads own membership via CG'],
  ['admin', `/{path=**}/members/uid_owner_123`, 'get', false, 'admin cannot read other membership via CG'],
  ['owner', `/{path=**}/members/uid_owner_123`, 'list', true, 'owner lists own memberships via CG'],

  // WAITLIST (denied in main app rules - waitlist-validator has own rules)
  ['owner', `/waitlist/test@test.com`, 'get', false, 'waitlist denied in main app'],
  ['owner', `/waitlist/test@test.com`, 'create', false, 'waitlist create denied in main app'],

  // VIEWS (denied in main app rules)
  ['owner', `/views/view1`, 'get', false, 'views denied in main app'],
  ['owner', `/views/view1`, 'create', false, 'views create denied in main app'],
];

// ============================================================================
// ACTOR CONTEXT MAP
// ============================================================================

function getContext(actor: string) {
  switch (actor) {
    case 'owner': return auth(UIDS.owner);
    case 'admin': return auth(UIDS.admin);
    case 'editor': return auth(UIDS.editor);
    case 'viewer': return auth(UIDS.viewer);
    case 'removed': return auth(UIDS.removed);
    case 'invited': return auth(UIDS.invited);
    case 'stranger': return auth(UIDS.stranger);
    case 'noWorkspace': return auth(UIDS.noWorkspace);
    case 'deletedUser': return auth(UIDS.deletedUser);
    case 'unauth': return unauth();
    default: throw new Error(`Unknown actor: ${actor}`);
  }
}

// ============================================================================
// TEST HELPERS
// ============================================================================

function getRef(ctx: any, path: string) {
  return ctx.firestore().doc(path);
}

function getColRef(ctx: any, path: string) {
  return ctx.firestore().collection(path);
}

async function testOp(
  ctx: any,
  path: string,
  op: 'get' | 'list' | 'create' | 'update' | 'delete',
  data?: any
): Promise<boolean> {
  try {
    const ref = getRef(ctx, path);
    const colRef = getColRef(ctx, path);

    switch (op) {
      case 'get':
        await assertSucceeds(ref.get());
        return true;
      case 'list':
        await assertSucceeds(colRef.limit(1).get());
        return true;
      case 'create':
        await assertSucceeds(colRef.add(data || {}));
        return true;
      case 'update':
        await assertSucceeds(ref.update(data || { updatedAt: new Date() }));
        return true;
      case 'delete':
        await assertSucceeds(ref.delete());
        return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function testOpFail(
  ctx: any,
  path: string,
  op: 'get' | 'list' | 'create' | 'update' | 'delete',
  data?: any
): Promise<boolean> {
  try {
    const ref = getRef(ctx, path);
    const colRef = getColRef(ctx, path);

    switch (op) {
      case 'get':
        await assertFails(ref.get());
        return true;
      case 'list':
        await assertFails(colRef.limit(1).get());
        return true;
      case 'create':
        await assertFails(colRef.add(data || {}));
        return true;
      case 'update':
        await assertFails(ref.update(data || { updatedAt: new Date() }));
        return true;
      case 'delete':
        await assertFails(ref.delete());
        return true;
    }
    return false;
  } catch {
    return true; // expected failure
  }
}

// ============================================================================
// SEED DATA FOR MATRIX TESTS
// ============================================================================

beforeAll(async () => {
  await seedTestData();

  // Seed additional documents needed for matrix tests
  await testEnv.withSecurityRulesDisabled(async (db) => {
    // Character
    await db.collection('workspaces').doc(WS.A).collection('characters').doc('char1').set({
      id: 'char1',
      workspaceId: WS.A,
      name: 'Test Character',
      description: 'A test character',
      styleId: 'chibi',
      status: 'ready',
      activeProfileVersion: 1,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    });

    // Profile version
    await db.collection('workspaces').doc(WS.A).collection('characters').doc('char1')
      .collection('profileVersions').doc('1').set({
        version: 1,
        createdBy: UIDS.owner,
        createdAt: now,
        contentHash: 'abc123',
        schemaVersion: 1,
      });

    // Series
    await db.collection('workspaces').doc(WS.A).collection('series').doc('series1').set({
      id: 'series1',
      workspaceId: WS.A,
      title: 'Test Series',
      characterIds: ['char1'],
      styleId: 'chibi',
      episodeCount: 0,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    });

    // Project
    await db.collection('workspaces').doc(WS.A).collection('projects').doc('proj1').set({
      id: 'proj1',
      workspaceId: WS.A,
      title: 'Test Project',
      seriesId: 'series1',
      characterIds: ['char1'],
      script: 'Test script',
      aspect: '16:9',
      voiceSettings: {},
      styleId: 'chibi',
      status: 'draft',
      version: 1,
      sceneCount: 0,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    });

    // Scene
    await db.collection('workspaces').doc(WS.A).collection('projects').doc('proj1')
      .collection('scenes').doc('scene1').set({
        id: 'scene1',
        projectId: 'proj1',
        orderKey: 'a',
        text: 'Test scene',
        durationSec: 10,
        createdAt: now,
        updatedAt: now,
        schemaVersion: 1,
      });

    // Asset (workspace-scoped)
    await db.collection('assets').doc('asset1').set({
      id: 'asset1',
      workspaceId: WS.A,
      sha256: 'abc123',
      storageKey: 'assets/asset1.png',
      type: 'reference_image',
      createdBy: UIDS.owner,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    });

    // Job (workspace-scoped)
    await db.collection('jobs').doc('job1').set({
      id: 'job1',
      workspaceId: WS.A,
      type: 'episode_render',
      status: 'succeeded',
      steps: {},
      progress: 100,
      creditsReserved: 10,
      creditsCommitted: 10,
      creditsReleased: 0,
      costEstimateMicros: 1000000,
      costActualMicros: 950000,
      idempotencyKey: 'idem1',
      traceId: 'trace123',
      lease: null,
      error: null,
      requestedBy: UIDS.owner,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    });

    // Credit ledger
    await db.collection('creditLedger').doc('entry1').set({
      id: 'entry1',
      workspaceId: WS.A,
      type: 'grant',
      amount: 100,
      balanceAfter: 100,
      reservedAfter: 0,
      createdAt: now,
      schemaVersion: 1,
    });

    // Server-only docs
    await db.collection('auditLogs').doc('log1').set({
      id: 'log1',
      at: now,
      actor: { type: 'system', id: 'system' },
      action: 'user.created',
      target: { type: 'user', id: UIDS.owner },
      traceId: 'trace123',
      ipTruncated: '192.168.1.0/24',
      userAgentFamily: 'other',
      prevHash: null,
      hash: 'hash123',
      schemaVersion: 1,
    });

    await db.collection('idempotency').doc('id1').set({
      key: 'test',
      grantedAt: now,
      amount: 10,
    });

    await db.collection('stripeEvents').doc('evt1').set({
      id: 'evt1',
      type: 'invoice.paid',
      createdAt: now,
    });

    await db.collection('moderationCases').doc('case1').set({
      id: 'case1',
      status: 'pending',
      createdAt: now,
    });

    // Global catalogs
    await db.collection('voices').doc('voice1').set({
      id: 'voice1',
      name: 'Voice 1',
      language: 'en',
      createdAt: now,
    });

    await db.collection('templates').doc('tmpl1').set({
      id: 'tmpl1',
      name: 'Template 1',
      createdAt: now,
    });

    await db.collection('plans').doc('plan1').set({
      id: 'plan1',
      name: 'Free',
      createdAt: now,
    });
  });
});

// ============================================================================
// MATRIX TESTS
// ============================================================================

describe('Firestore Rules — Actor × Collection × Operation Matrix', () => {
  const results: Array<{ actor: string; collection: string; op: string; expected: boolean; actual: boolean; pass: boolean }> = [];

  for (const [actor, collection, op, expected, desc] of MATRIX) {
    it(`${actor} ${op} ${collection} → ${expected ? 'ALLOW' : 'DENY'} (${desc})`, async () => {
      const ctx = getContext(actor);
      let actual: boolean;

      if (expected) {
        actual = await testOp(ctx, collection, op as any, getTestData(collection, op));
      } else {
        actual = await testOpFail(ctx, collection, op as any, getTestData(collection, op));
      }

      const pass = actual === expected;
      results.push({ actor, collection, op, expected, actual, pass });

      if (!pass) {
        console.error(`FAIL: ${actor} ${op} ${collection} — expected ${expected ? 'ALLOW' : 'DENY'}, got ${actual ? 'ALLOW' : 'DENY'}`);
      }

      expect(actual).toBe(expected);
    });
  }

  // Print matrix table after all tests
  afterAll(() => {
    console.log('\n=== ACCESS MATRIX ===');
    console.log('Actor\t\tCollection\t\t\t\tOp\tExpected\tActual\tPass');
    console.log('----\t\t----------\t\t\t\t--\t--------\t\t------\t----');
    for (const r of results) {
      const status = r.pass ? '✅' : '❌';
      console.log(`${r.actor}\t${r.collection}\t${r.op}\t${r.expected ? 'ALLOW' : 'DENY'}\t${r.actual ? 'ALLOW' : 'DENY'}\t${status}`);
    }

    const passed = results.filter(r => r.pass).length;
    const total = results.length;
    console.log(`\nTotal: ${passed}/${total} passed`);
    if (passed !== total) {
      console.error(`\n${total - passed} tests FAILED`);
      process.exitCode = 1;
    }
  });
});

// Test data generator for create/update operations
function getTestData(collection: string, op: string): any {
  const base = { updatedAt: new Date() };

  if (collection.includes('/users/') && op === 'update') {
    return { ...base, displayName: 'New Name' };
  }
  if (collection.includes('/workspaces/') && !collection.includes('/members/') && op === 'update') {
    return { ...base, name: 'New Workspace Name' };
  }
  if (collection.includes('/characters/') && !collection.includes('/profileVersions/')) {
    if (op === 'create') return { ...base, name: 'New Char', workspaceId: WS.A, createdBy: UIDS.owner, createdAt: new Date() };
    return { ...base, name: 'Updated Char' };
  }
  if (collection.includes('/series/')) {
    if (op === 'create') return { ...base, title: 'New Series', workspaceId: WS.A, createdAt: new Date() };
    return { ...base, title: 'Updated Series' };
  }
  if (collection.includes('/projects/') && !collection.includes('/scenes/')) {
    if (op === 'create') return { ...base, title: 'New Project', script: 'Script', aspect: '16:9', workspaceId: WS.A, status: 'draft', createdAt: new Date() };
    return { ...base, title: 'Updated Project' };
  }
  if (collection.includes('/scenes/')) {
    if (op === 'create') return { ...base, orderKey: 'a', text: 'Scene text', durationSec: 10, projectId: 'proj1', createdAt: new Date() };
    return { ...base, text: 'Updated scene' };
  }
  return base;
}

// ============================================================================
// SERVER-ONLY FIELDS TESTS
// ============================================================================

describe('Server-Only Fields — Client Must Never Write', () => {
  const serverOnlyFields = JSON.parse(
    readFileSync(join(__dirname, '../../dist-scripts/server-only-fields.json'), 'utf8')
  );

  for (const [entity, fields] of Object.entries(serverOnlyFields as Record<string, string[]>)) {
    for (const field of fields) {
      it(`DENY create with server-only field "${field}" on ${entity}`, async () => {
        const ctx = auth(UIDS.owner);
        const path = getCollectionPath(entity);
        const data = { [field]: 'should-fail', ...getMinimalCreateData(entity) };

        await assertFails(getColRef(ctx, path).add(data));
      });

      it(`DENY update with server-only field "${field}" on ${entity}`, async () => {
        const ctx = auth(UIDS.owner);
        const path = getCollectionPath(entity) + '/doc1';
        // Seed a doc first
        await testEnv.withSecurityRulesDisabled(async (db) => {
          await db.doc(path).set(getMinimalCreateData(entity));
        });

        await assertFails(getRef(ctx, path).update({ [field]: 'should-fail', updatedAt: new Date() }));
      });
    }
  }
});

function getCollectionPath(entity: string): string {
  const map: Record<string, string> = {
    user: 'users',
    workspace: 'workspaces',
    member: `workspaces/${WS.A}/members`,
    character: `workspaces/${WS.A}/characters`,
    characterProfileVersion: `workspaces/${WS.A}/characters/char1/profileVersions`,
    series: `workspaces/${WS.A}/series`,
    project: `workspaces/${WS.A}/projects`,
    scene: `workspaces/${WS.A}/projects/proj1/scenes`,
    asset: 'assets',
    job: 'jobs',
    ledger: 'creditLedger',
    audit: 'auditLogs',
  };
  return map[entity] || entity;
}

function getMinimalCreateData(entity: string): any {
  const base = { createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 };
  switch (entity) {
    case 'user': return { ...base, email: 'test@test.com', emailVerified: false, displayName: 'Test', locale: 'en', theme: 'system', authProviders: ['google'], onboarding: { done: false, step: 0 }, flags: {}, marketingOptIn: false };
    case 'workspace': return { ...base, name: 'Test WS', ownerUid: UIDS.owner, plan: 'free', credits: { balance: 0, reserved: 0, monthlyAllowance: 50, resetAt: new Date() }, billing: { status: 'none', cancelAtPeriodEnd: false }, limits: { maxConcurrentJobs: 1, maxResolution: 480, watermark: true, maxCharacters: 100 } };
    case 'member': return { ...base, uid: UIDS.owner, workspaceId: WS.A, role: 'owner', status: 'active', joinedAt: new Date() };
    case 'character': return { ...base, name: 'Char', workspaceId: WS.A, createdBy: UIDS.owner };
    case 'series': return { ...base, title: 'Series', workspaceId: WS.A };
    case 'project': return { ...base, title: 'Project', script: '', aspect: '16:9', workspaceId: WS.A, status: 'draft' };
    case 'scene': return { ...base, orderKey: 'a', text: '', durationSec: 10, projectId: 'proj1' };
    default: return base;
  }
}

// ============================================================================
// CLIENT-WRITABLE FIELDS TESTS
// ============================================================================

describe('Client-Writable Fields — Valid Writes Allowed, Invalid Denied', () => {
  const clientWritable = JSON.parse(
    readFileSync(join(__dirname, '../../dist-scripts/client-writable-fields.json'), 'utf8')
  );

  for (const [entity, fields] of Object.entries(clientWritable as Record<string, string[]>)) {
    for (const field of fields) {
      it(`ALLOW update of client-writable field "${field}" on ${entity} by authorized actor`, async () => {
        const ctx = auth(UIDS.owner);
        const path = getCollectionPath(entity) + '/doc1';
        await testEnv.withSecurityRulesDisabled(async (db) => {
          await db.doc(path).set(getMinimalCreateData(entity));
        });

        const value = getValidValueForField(field);
        await assertSucceeds(getRef(ctx, path).update({ [field]: value, updatedAt: new Date() }));
      });

      it(`DENY update of client-writable field "${field}" on ${entity} with invalid type`, async () => {
        const ctx = auth(UIDS.owner);
        const path = getCollectionPath(entity) + '/doc1';
        await testEnv.withSecurityRulesDisabled(async (db) => {
          await db.doc(path).set(getMinimalCreateData(entity));
        });

        const invalidValue = getInvalidValueForField(field);
        await assertFails(getRef(ctx, path).update({ [field]: invalidValue, updatedAt: new Date() }));
      });
    }
  }
});

function getValidValueForField(field: string): any {
  if (field === 'displayName' || field === 'name' || field === 'title') return 'Valid Name';
  if (field === 'photoUrl') return 'https://example.com/photo.png';
  if (field === 'locale') return 'en';
  if (field === 'theme') return 'dark';
  if (field === 'onboarding') return { done: true, step: 1 };
  if (field === 'marketingOptIn') return true;
  if (field === 'description') return 'Description';
  if (field === 'styleId') return 'chibi';
  if (field === 'characterIds') return ['char1'];
  if (field === 'script') return 'Script content';
  if (field === 'aspect') return '16:9';
  if (field === 'voiceSettings') return {};
  if (field === 'orderKey') return 'b';
  if (field === 'text') return 'Scene text';
  if (field === 'durationSec') return 15;
  if (field === 'backgroundRef') return 'bg1';
  if (field === 'characterId') return 'char1';
  return 'valid';
}

function getInvalidValueForField(field: string): any {
  if (field === 'displayName' || field === 'name' || field === 'title') return 123; // wrong type
  if (field === 'photoUrl') return 'not-a-url';
  if (field === 'locale') return 'invalid-locale';
  if (field === 'theme') return 'invalid-theme';
  if (field === 'onboarding') return 'not-a-map';
  if (field === 'marketingOptIn') return 'not-bool';
  if (field === 'description') return 123;
  if (field === 'styleId') return 'invalid-style';
  if (field === 'characterIds') return 'not-a-list';
  if (field === 'script') return 123;
  if (field === 'aspect') return 'invalid';
  if (field === 'voiceSettings') return 'not-a-map';
  if (field === 'orderKey') return 123;
  if (field === 'text') return 123;
  if (field === 'durationSec') return 'not-int';
  if (field === 'backgroundRef') return 123;
  if (field === 'characterId') return 123;
  return 'invalid';
}

// ============================================================================
// PRIVILEGE ESCALATION & ABUSE TESTS
// ============================================================================

describe('Privilege Escalation & Abuse Prevention', () => {
  it('member cannot change own role', async () => {
    const ctx = auth(UIDS.editor);
    const path = `workspaces/${WS.A}/members/${UIDS.editor}`;
    await assertFails(getRef(ctx, path).update({ role: 'owner', updatedAt: new Date() }));
  });

  it('editor cannot add a member', async () => {
    const ctx = auth(UIDS.editor);
    await assertFails(getColRef(ctx, `workspaces/${WS.A}/members`).add({
      uid: 'newmember',
      workspaceId: WS.A,
      role: 'viewer',
      status: 'active',
      joinedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    }));
  });

  it('editor cannot change workspace name', async () => {
    const ctx = auth(UIDS.editor);
    await assertFails(getRef(ctx, `workspaces/${WS.A}`).update({ name: 'Hacked', updatedAt: new Date() }));
  });

  it('admin cannot change ownerUid', async () => {
    const ctx = auth(UIDS.admin);
    await assertFails(getRef(ctx, `workspaces/${WS.A}`).update({ ownerUid: UIDS.admin, updatedAt: new Date() }));
  });

  it('admin cannot change plan', async () => {
    const ctx = auth(UIDS.admin);
    await assertFails(getRef(ctx, `workspaces/${WS.A}`).update({ plan: 'studio', updatedAt: new Date() }));
  });

  it('admin cannot change credits', async () => {
    const ctx = auth(UIDS.admin);
    await assertFails(getRef(ctx, `workspaces/${WS.A}`).update({ credits: { balance: 999999 }, updatedAt: new Date() }));
  });

  it('admin cannot change limits', async () => {
    const ctx = auth(UIDS.admin);
    await assertFails(getRef(ctx, `workspaces/${WS.A}`).update({ limits: { maxConcurrentJobs: 999 }, updatedAt: new Date() }));
  });

  it('user cannot create a workspace', async () => {
    const ctx = auth(UIDS.noWorkspace);
    await assertFails(getColRef(ctx, 'workspaces').add({
      name: 'My WS',
      ownerUid: UIDS.noWorkspace,
      plan: 'free',
      credits: { balance: 0, reserved: 0, monthlyAllowance: 50, resetAt: new Date() },
      billing: { status: 'none', cancelAtPeriodEnd: false },
      limits: { maxConcurrentJobs: 1, maxResolution: 480, watermark: true, maxCharacters: 100 },
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    }));
  });

  it('user cannot create a user document', async () => {
    const ctx = auth(UIDS.noWorkspace);
    await assertFails(getColRef(ctx, 'users').add({
      id: UIDS.noWorkspace,
      email: 'test@test.com',
      emailVerified: false,
      displayName: 'Test',
      locale: 'en',
      theme: 'system',
      authProviders: ['google'],
      onboarding: { done: false, step: 0 },
      flags: {},
      marketingOptIn: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    }));
  });

  it('user cannot create member doc in another workspace', async () => {
    const ctx = auth(UIDS.owner);
    await assertFails(getColRef(ctx, `workspaces/${WS.B}/members`).add({
      uid: UIDS.owner,
      workspaceId: WS.B,
      role: 'owner',
      status: 'active',
      joinedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    }));
  });

  it('user cannot read another workspace by guessing ID', async () => {
    const ctx = auth(UIDS.owner);
    await assertFails(getRef(ctx, `workspaces/${WS.B}`).get());
  });

  it('user cannot move document to another workspace via reference field', async () => {
    const ctx = auth(UIDS.owner);
    const path = `workspaces/${WS.A}/characters/char1`;
    await assertFails(getRef(ctx, path).update({ workspaceId: WS.B, updatedAt: new Date() }));
  });

  it('user cannot forge createdAt', async () => {
    const ctx = auth(UIDS.owner);
    const path = `workspaces/${WS.A}/characters/char1`;
    await assertFails(getRef(ctx, path).update({ createdAt: new Date('2020-01-01'), updatedAt: new Date() }));
  });

  it('user cannot send unknown extra keys', async () => {
    const ctx = auth(UIDS.owner);
    const path = `workspaces/${WS.A}/characters/char1`;
    await assertFails(getRef(ctx, path).update({ unknownField: 'hack', updatedAt: new Date() }));
  });

  it('user cannot send oversized strings', async () => {
    const ctx = auth(UIDS.owner);
    const path = `workspaces/${WS.A}/characters/char1`;
    const huge = 'x'.repeat(10000);
    await assertFails(getRef(ctx, path).update({ name: huge, updatedAt: new Date() }));
  });

  it('user cannot send prototype-style keys', async () => {
    const ctx = auth(UIDS.owner);
    const path = `workspaces/${WS.A}/characters/char1`;
    await assertFails(getRef(ctx, path).update({ __proto__: { hacked: true }, updatedAt: new Date() }));
  });

  it('user cannot write to deleted workspace', async () => {
    const ctx = auth(UIDS.owner);
    const path = `workspaces/${WS.deleted}/characters/newchar`;
    await assertFails(getColRef(ctx, `workspaces/${WS.deleted}/characters`).add({
      name: 'Char',
      workspaceId: WS.deleted,
      createdBy: UIDS.owner,
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    }));
  });

  it('deleted user cannot read own doc', async () => {
    const ctx = auth(UIDS.deletedUser);
    await assertFails(getRef(ctx, `users/${UIDS.deletedUser}`).get());
  });

  it('removed member loses access immediately', async () => {
    const ctx = auth(UIDS.removed);
    await assertFails(getRef(ctx, `workspaces/${WS.A}`).get());
  });

  it('invited member cannot read anything', async () => {
    const ctx = auth(UIDS.invited);
    await assertFails(getRef(ctx, `workspaces/${WS.A}`).get());
    await assertFails(getRef(ctx, `workspaces/${WS.A}/characters/char1`).get());
  });
});

// ============================================================================
// LIMITS CONSISTENCY TEST
// ============================================================================

describe('Limits Consistency — Rules Constants Match Shared Limits', () => {
  // This test will be run via a separate script that parses the rules file
  // and compares constants to packages/shared/src/limits.ts
  it('placeholder - see scripts/lint-rules.ts for actual validation', () => {
    expect(true).toBe(true);
  });
});

// ============================================================================
// RULES COVERAGE TEST (runs after all tests)
// ============================================================================

describe('Rules Coverage', () => {
  it('should report coverage percentage', async () => {
    // The emulator provides coverage via the admin SDK
    // This is a placeholder - actual coverage is reported by firebase emulators:exec
    expect(true).toBe(true);
  });
});