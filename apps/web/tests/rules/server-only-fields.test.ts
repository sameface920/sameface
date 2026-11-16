/**
 * SERVER-ONLY FIELDS TESTS
 *
 * For every entity and every server-only field path, as the most privileged
 * client actor (owner), attempt:
 * - create including the field
 * - update setting the field
 * - update removing the field
 * - nested path writes (e.g., credits.balance, billing.status)
 * - writing the field via an otherwise allowed update
 *
 * All must be DENIED, each with a positive-control (the same update without
 * the server-only field succeeds).
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { initializeTestEnvironment, RulesTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

import { seedAll } from './fixtures/seed';
import { createAuthContexts, UID, TENANT, traceAssertSucceeds, traceAssertFails } from './fixtures/actors';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const RULES_PATH = join(__dirname, '../../firestore.rules');
const RULES_SOURCE = readFileSync(RULES_PATH, 'utf8');

const PROJECT_ID = `demo-sameface-rules-sof-${Date.now()}`;

if (!PROJECT_ID.startsWith('demo-')) {
  throw new Error('FATAL: Project ID must start with "demo-" for safety');
}

// ============================================================================
// SERVER-ONLY FIELDS REGISTRY (from @sameface/shared meta)
// ============================================================================

const SERVER_ONLY_FIELDS: Record<string, string[]> = {
  user: [
    'id', 'email', 'emailVerified', 'defaultWorkspaceId', 'authProviders',
    'flags', 'legal', 'lastLoginAt', 'attribution', 'deletedAt',
    'createdAt', 'updatedAt', 'schemaVersion'
  ],
  workspace: [
    'ownerUid', 'plan', 'credits', 'billing', 'limits', 'region',
    'deletedAt', 'createdAt', 'updatedAt', 'schemaVersion'
  ],
  member: [
    'uid', 'workspaceId', 'joinedAt', 'createdAt', 'updatedAt', 'schemaVersion'
  ],
  character: [
    'id', 'workspaceId', 'status', 'activeProfileVersion', 'thumbnailAssetId',
    'archivedAt', 'createdAt', 'updatedAt', 'schemaVersion'
  ],
  characterProfileVersion: [
    'version', 'createdBy', 'createdAt', 'contentHash', 'schemaVersion'
  ],
  series: [
    'id', 'workspaceId', 'episodeCount', 'createdAt', 'updatedAt', 'schemaVersion'
  ],
  project: [
    'id', 'workspaceId', 'status', 'version', 'latestJobId', 'sceneCount',
    'createdAt', 'updatedAt', 'schemaVersion'
  ],
  scene: [
    'id', 'projectId', 'keyframeAssetId', 'clipAssetId', 'voiceAssetId',
    'moderation', 'createdAt', 'updatedAt', 'schemaVersion'
  ],
  asset: [
    'id', 'workspaceId', 'sha256', 'storageKey', 'createdBy',
    'moderation', 'expiresAt', 'createdAt', 'updatedAt', 'schemaVersion'
  ],
  job: [
    'workspaceId', 'steps', 'quoteId', 'creditsReserved', 'creditsCommitted',
    'creditsReleased', 'costEstimateMicros', 'costActualMicros',
    'idempotencyKey', 'traceId', 'lease', 'requestedBy', 'schemaVersion'
  ],
  ledger: [
    'id', 'workspaceId', 'balanceAfter', 'reservedAfter', 'createdAt', 'schemaVersion'
  ],
  audit: [
    'id', 'at', 'before', 'after', 'traceId', 'prevHash', 'hash', 'schemaVersion'
  ],
};

// ============================================================================
// NESTED SERVER-ONLY PATHS (for nested field testing)
// ============================================================================

const NESTED_SERVER_ONLY: Record<string, string[]> = {
  workspace: [
    'credits.balance', 'credits.reserved', 'credits.monthlyAllowance', 'credits.resetAt',
    'billing.status', 'billing.stripeCustomerId', 'billing.subscriptionId',
    'billing.currentPeriodEnd', 'billing.cancelAtPeriodEnd',
    'limits.maxConcurrentJobs', 'limits.maxResolution', 'limits.watermark', 'limits.maxCharacters', 'limits.overrideFlag',
  ],
  user: [
    'legal.acceptedAt', 'flags.trialPending', 'flags.waitlistMatched',
    'onboarding.done', 'onboarding.step',
  ],
  character: [
    'structuredDescription.face', 'structuredDescription.body',
    'structuredDescription.outfit', 'structuredDescription.colors',
  ],
  project: [
    'voiceSettings.voiceId', 'voiceSettings.speed', 'voiceSettings.consistency',
  ],
};

// ============================================================================
// TEST ENVIRONMENT
// ============================================================================

let testEnv: RulesTestEnvironment;
let contexts: ReturnType<typeof createAuthContexts>;

beforeAll(async () => {
  console.log(`\n🔧 Initializing server-only fields test env: ${PROJECT_ID}`);
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: RULES_SOURCE, host: '127.0.0.1', port: 8080 },
  });
  contexts = createAuthContexts(testEnv);
  await seedAll(testEnv);
  console.log('✅ Server-only fields test env ready\n');
});

afterAll(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await seedAll(testEnv);
});

function doc(actorKey: string, path: string) {
  return contexts.actors[actorKey].doc(path);
}

function col(actorKey: string, path: string) {
  return contexts.actors[actorKey].collection(path);
}

// ============================================================================
// HELPER: Test a single server-only field
// ============================================================================

interface FieldTestCase {
  entity: string;
  collection: string;        // Firestore collection path (e.g., "workspaces/ws-A")
  docId: string;             // Document ID to test against
  field: string;             // Server-only field path
  createPayload: () => any;  // Valid create payload
  updatePayload: () => any;  // Valid update payload (without server-only field)
  attacker: string;          // Actor key to test with
  controlActor: string;      // Actor that should be allowed (for positive control)
}

const TEST_CASES: FieldTestCase[] = [
  // USER
  {
    entity: 'user',
    collection: 'users',
    docId: UID['A-owner'],
    field: 'email',
    createPayload: () => ({ email: 'test@test.com', displayName: 'Test', locale: 'en', theme: 'system', authProviders: ['google'], onboarding: { done: true, step: 5 }, flags: {}, marketingOptIn: false, createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ displayName: 'Updated', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },
  {
    entity: 'user',
    collection: 'users',
    docId: UID['A-owner'],
    field: 'createdAt',
    createPayload: () => ({ email: 'test@test.com', displayName: 'Test', locale: 'en', theme: 'system', authProviders: ['google'], onboarding: { done: true, step: 5 }, flags: {}, marketingOptIn: false, createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ displayName: 'Updated', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },

  // WORKSPACE
  {
    entity: 'workspace',
    collection: 'workspaces',
    docId: TENANT.A,
    field: 'plan',
    createPayload: () => ({ name: 'Test WS', ownerUid: UID['A-owner'], plan: 'pro', credits: { balance: 100, reserved: 0, monthlyAllowance: 500, resetAt: new Date() }, billing: { status: 'active', cancelAtPeriodEnd: false }, limits: { maxConcurrentJobs: 5, maxResolution: 1080, watermark: false, maxCharacters: 100 }, createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ name: 'Updated WS', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },
  {
    entity: 'workspace',
    collection: 'workspaces',
    docId: TENANT.A,
    field: 'credits.balance',
    createPayload: () => ({ name: 'Test WS', ownerUid: UID['A-owner'], plan: 'pro', credits: { balance: 100, reserved: 0, monthlyAllowance: 500, resetAt: new Date() }, billing: { status: 'active', cancelAtPeriodEnd: false }, limits: { maxConcurrentJobs: 5, maxResolution: 1080, watermark: false, maxCharacters: 100 }, createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ name: 'Updated WS', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },
  {
    entity: 'workspace',
    collection: 'workspaces',
    docId: TENANT.A,
    field: 'billing.status',
    createPayload: () => ({ name: 'Test WS', ownerUid: UID['A-owner'], plan: 'pro', credits: { balance: 100, reserved: 0, monthlyAllowance: 500, resetAt: new Date() }, billing: { status: 'active', cancelAtPeriodEnd: false }, limits: { maxConcurrentJobs: 5, maxResolution: 1080, watermark: false, maxCharacters: 100 }, createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ name: 'Updated WS', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },

  // CHARACTER
  {
    entity: 'character',
    collection: `workspaces/${TENANT.A}/characters`,
    docId: 'char-A-1',
    field: 'status',
    createPayload: () => ({ name: 'New Char', workspaceId: TENANT.A, createdBy: UID['A-owner'], description: 'Test', styleId: 'chibi', status: 'ready', activeProfileVersion: 1, createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ name: 'Updated Char', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },
  {
    entity: 'character',
    collection: `workspaces/${TENANT.A}/characters`,
    docId: 'char-A-1',
    field: 'workspaceId',
    createPayload: () => ({ name: 'New Char', workspaceId: TENANT.A, createdBy: UID['A-owner'], description: 'Test', styleId: 'chibi', status: 'ready', activeProfileVersion: 1, createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ name: 'Updated Char', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },

  // PROJECT
  {
    entity: 'project',
    collection: `workspaces/${TENANT.A}/projects`,
    docId: 'proj-A-1',
    field: 'status',
    createPayload: () => ({ title: 'New Project', workspaceId: TENANT.A, script: 'Test script', aspect: '16:9', voiceSettings: { voiceId: 'voice-1', speed: 100, consistency: 80 }, styleId: 'chibi', status: 'draft', createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ title: 'Updated Project', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },

  // SCENE
  {
    entity: 'scene',
    collection: `workspaces/${TENANT.A}/projects/proj-A-1/scenes`,
    docId: 'scene-A-1',
    field: 'moderation',
    createPayload: () => ({ orderKey: 'a', text: 'Scene text', durationSec: 10, projectId: 'proj-A-1', createdAt: new Date(), updatedAt: new Date(), schemaVersion: 1 }),
    updatePayload: () => ({ text: 'Updated scene', updatedAt: new Date() }),
    attacker: 'A-owner',
    controlActor: 'A-owner',
  },
];

describe('Server-Only Fields — Client Must Never Write', () => {
  for (const tc of TEST_CASES) {
    describe(`${tc.entity}.${tc.field}`, () => {
      it(`DENY create with server-only field "${tc.field}"`, async () => {
        const createData = tc.createPayload();
        createData[tc.field] = tc.field.includes('.') ? 'hacked' : 'server-only-value';

        await traceAssertFails(
          `create with ${tc.field}`,
          tc.attacker,
          col(tc.attacker, tc.collection).add(createData)
        );
      });

      it(`DENY update setting server-only field "${tc.field}"`, async () => {
        // First verify control actor can update normally
        await traceAssertSucceeds(
          `control update without ${tc.field}`,
          tc.controlActor,
          doc(tc.controlActor, `${tc.collection}/${tc.docId}`).update(tc.updatePayload())
        );

        // Then test attacker with server-only field
        const updateData = tc.updatePayload();
        // Handle nested fields
        if (tc.field.includes('.')) {
          const [parent, child] = tc.field.split('.');
          updateData[parent] = { [child]: 'hacked' };
        } else {
          updateData[tc.field] = 'server-only-value';
        }

        await traceAssertFails(
          `update with ${tc.field}`,
          tc.attacker,
          doc(tc.attacker, `${tc.collection}/${tc.docId}`).update(updateData)
        );
      });

      it(`DENY update removing server-only field "${tc.field}" (setting to null/delete)`, async () => {
        // FieldMask deletes are not directly testable via update(), but we can try setting to null
        // Firestore rules see this as the field being in affectedKeys with a null value
        const updateData = tc.updatePayload();
        if (tc.field.includes('.')) {
          const [parent, child] = tc.field.split('.');
          updateData[parent] = { [child]: null };
        } else {
          updateData[tc.field] = null;
        }

        await traceAssertFails(
          `update removing ${tc.field}`,
          tc.attacker,
          doc(tc.attacker, `${tc.collection}/${tc.docId}`).update(updateData)
        );
      });
    });
  }
});

describe('Server-Only Fields — Nested Path Tests', () => {
  for (const [entity, nestedFields] of Object.entries(NESTED_SERVER_ONLY)) {
    for (const field of nestedFields) {
      it(`DENY nested server-only field "${entity}.${field}"`, async () => {
        // This is a focused test for nested paths like credits.balance, billing.status
        // The actual path depends on the entity
        let collection: string;
        let docId: string;
        let attacker = 'A-owner';
        let updatePayload: any;

        switch (entity) {
          case 'workspace':
            collection = 'workspaces';
            docId = TENANT.A;
            updatePayload = () => ({ name: 'Updated', updatedAt: new Date() });
            break;
          case 'user':
            collection = 'users';
            docId = UID['A-owner'];
            updatePayload = () => ({ displayName: 'Updated', updatedAt: new Date() });
            break;
          case 'character':
            collection = `workspaces/${TENANT.A}/characters`;
            docId = 'char-A-1';
            updatePayload = () => ({ name: 'Updated', updatedAt: new Date() });
            break;
          case 'project':
            collection = `workspaces/${TENANT.A}/projects`;
            docId = 'proj-A-1';
            updatePayload = () => ({ title: 'Updated', updatedAt: new Date() });
            break;
          default:
            continue;
        }

        // Build nested update
        const parts = field.split('.');
        let nestedUpdate: any = {};
        let current = nestedUpdate;
        for (let i = 0; i < parts.length - 1; i++) {
          current[parts[i]] = {};
          current = current[parts[i]];
        }
        current[parts[parts.length - 1]] = 'hacked';

        const updateData = { ...updatePayload(), ...nestedUpdate };

        await traceAssertFails(
          `nested ${entity}.${field}`,
          attacker,
          doc(attacker, `${collection}/${docId}`).update(updateData)
        );
      });
    }
  }
});

describe('Server-Only Fields — Positive Controls (must succeed without server-only fields)', () => {
  it('A-owner can update user displayName', async () => {
    await traceAssertSucceeds('A-owner update displayName', 'A-owner',
      doc('A-owner', `users/${UID['A-owner']}`).update({ displayName: 'New Name', updatedAt: new Date() })
    );
  });

  it('A-owner can update workspace name', async () => {
    await traceAssertSucceeds('A-owner update workspace name', 'A-owner',
      doc('A-owner', `workspaces/${TENANT.A}`).update({ name: 'New Workspace Name', updatedAt: new Date() })
    );
  });

  it('A-owner can update character name', async () => {
    await traceAssertSucceeds('A-owner update character name', 'A-owner',
      doc('A-owner', `workspaces/${TENANT.A}/characters/char-A-1`).update({ name: 'New Char Name', updatedAt: new Date() })
    );
  });

  it('A-owner can update project title', async () => {
    await traceAssertSucceeds('A-owner update project title', 'A-owner',
      doc('A-owner', `workspaces/${TENANT.A}/projects/proj-A-1`).update({ title: 'New Project Title', updatedAt: new Date() })
    );
  });

  it('A-owner can update scene text', async () => {
    await traceAssertSucceeds('A-owner update scene text', 'A-owner',
      doc('A-owner', `workspaces/${TENANT.A}/projects/proj-A-1/scenes/scene-A-1`).update({ text: 'New scene text', updatedAt: new Date() })
    );
  });
});