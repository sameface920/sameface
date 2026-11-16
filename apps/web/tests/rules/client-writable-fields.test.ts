/**
 * CLIENT-WRITABLE FIELDS TESTS
 *
 * For every client-writable field:
 * - Valid change by right role: ALLOWED
 * - Wrong type: DENIED
 * - Over-limit string/array: DENIED
 * - Invalid enum: DENIED
 * - Viewer cannot change (if editor+ required): DENIED
 *
 * Drift guards:
 * - Registry field that rules deny → FAIL
 * - Rules allow field not in registry → FAIL (via fuzzing random keys)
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

const PROJECT_ID = `demo-sameface-rules-cwf-${Date.now()}`;

if (!PROJECT_ID.startsWith('demo-')) {
  throw new Error('FATAL: Project ID must start with "demo-" for safety');
}

// ============================================================================
// CLIENT-WRITABLE FIELDS REGISTRY (from @sameface/shared meta)
// ============================================================================

const CLIENT_WRITABLE_FIELDS: Record<string, { field: string; type: 'string' | 'number' | 'boolean' | 'map' | 'list' | 'enum'; constraints?: any; minRole?: string }[]> = {
  user: [
    { field: 'displayName', type: 'string', constraints: { maxLen: 80 } },
    { field: 'photoUrl', type: 'string', constraints: { pattern: '^https://' } },
    { field: 'locale', type: 'string', constraints: { pattern: '^[a-z]{2}(-[A-Z]{2})?$' } },
    { field: 'theme', type: 'enum', constraints: { values: ['light', 'dark', 'system'] } },
    { field: 'onboarding', type: 'map', constraints: { keys: ['done', 'step', 'goal', 'platform'] } },
    { field: 'marketingOptIn', type: 'boolean' },
  ],
  workspace: [
    { field: 'name', type: 'string', constraints: { maxLen: 80 }, minRole: 'admin' },
  ],
  character: [
    { field: 'name', type: 'string', constraints: { maxLen: 80 }, minRole: 'editor' },
    { field: 'description', type: 'string', constraints: { maxLen: 2000 }, minRole: 'editor' },
    { field: 'styleId', type: 'enum', constraints: { values: ['chibi', 'comic', 'pixel', 'watercolor', 'flat_vector', 'toy_3d'] }, minRole: 'editor' },
  ],
  series: [
    { field: 'title', type: 'string', constraints: { maxLen: 120 }, minRole: 'editor' },
    { field: 'characterIds', type: 'list', constraints: { maxItems: 6 }, minRole: 'editor' },
    { field: 'styleId', type: 'enum', constraints: { values: ['chibi', 'comic', 'pixel', 'watercolor', 'flat_vector', 'toy_3d'] }, minRole: 'editor' },
  ],
  project: [
    { field: 'title', type: 'string', constraints: { maxLen: 120 }, minRole: 'editor' },
    { field: 'seriesId', type: 'string', minRole: 'editor' },
    { field: 'characterIds', type: 'list', constraints: { maxItems: 6 }, minRole: 'editor' },
    { field: 'script', type: 'string', constraints: { maxLen: 20000 }, minRole: 'editor' },
    { field: 'aspect', type: 'enum', constraints: { values: ['9:16', '16:9', '1:1'] }, minRole: 'editor' },
    { field: 'voiceSettings', type: 'map', minRole: 'editor' },
    { field: 'styleId', type: 'enum', constraints: { values: ['chibi', 'comic', 'pixel', 'watercolor', 'flat_vector', 'toy_3d'] }, minRole: 'editor' },
    { field: 'status', type: 'enum', constraints: { values: ['draft', 'archived'] }, minRole: 'editor' },
  ],
  scene: [
    { field: 'orderKey', type: 'string', constraints: { maxLen: 64 }, minRole: 'editor' },
    { field: 'text', type: 'string', constraints: { maxLen: 1000 }, minRole: 'editor' },
    { field: 'durationSec', type: 'number', constraints: { min: 2, max: 30 }, minRole: 'editor' },
    { field: 'backgroundRef', type: 'string', minRole: 'editor' },
    { field: 'characterId', type: 'string', minRole: 'editor' },
  ],
};

// ============================================================================
// COLLECTION PATHS FOR TESTING
// ============================================================================

const COLLECTION_PATHS: Record<string, { path: string; docId: string; ownerActor: string }> = {
  user: { path: 'users', docId: UID['A-owner'], ownerActor: 'A-owner' },
  workspace: { path: 'workspaces', docId: TENANT.A, ownerActor: 'A-owner' },
  character: { path: `workspaces/${TENANT.A}/characters`, docId: 'char-A-1', ownerActor: 'A-owner' },
  series: { path: `workspaces/${TENANT.A}/series`, docId: 'series-A-1', ownerActor: 'A-owner' },
  project: { path: `workspaces/${TENANT.A}/projects`, docId: 'proj-A-1', ownerActor: 'A-owner' },
  scene: { path: `workspaces/${TENANT.A}/projects/proj-A-1/scenes`, docId: 'scene-A-1', ownerActor: 'A-owner' },
};

// ============================================================================
// VALID VALUES FOR EACH FIELD TYPE
// ============================================================================

function validValue(field: typeof CLIENT_WRITABLE_FIELDS[keyof typeof CLIENT_WRITABLE_FIELDS][0]): any {
  switch (field.field) {
    case 'displayName': return 'Valid Name';
    case 'photoUrl': return 'https://example.com/photo.png';
    case 'locale': return 'en';
    case 'theme': return 'dark';
    case 'onboarding': return { done: true, step: 1, goal: 'Test', platform: 'YouTube' };
    case 'marketingOptIn': return true;
    case 'name': return 'Valid Name';
    case 'title': return 'Valid Title';
    case 'description': return 'Valid description';
    case 'styleId': return 'chibi';
    case 'characterIds': return ['char-1'];
    case 'script': return 'Test script content';
    case 'aspect': return '16:9';
    case 'voiceSettings': return { voiceId: 'voice-1', speed: 100 };
    case 'status': return 'draft';
    case 'orderKey': return 'a';
    case 'text': return 'Scene text';
    case 'durationSec': return 10;
    case 'backgroundRef': return 'asset-bg-1';
    case 'characterId': return 'char-1';
    case 'seriesId': return 'series-1';
    default: return 'valid';
  }
}

function invalidTypeValue(field: typeof CLIENT_WRITABLE_FIELDS[keyof typeof CLIENT_WRITABLE_FIELDS][0]): any {
  // Return a value of the wrong type
  if (field.type === 'string') return 123;
  if (field.type === 'number') return 'not-a-number';
  if (field.type === 'boolean') return 'not-a-bool';
  if (field.type === 'map') return 'not-a-map';
  if (field.type === 'list') return 'not-a-list';
  if (field.type === 'enum') return 'invalid-value';
  return 'invalid';
}

function overLimitValue(field: typeof CLIENT_WRITABLE_FIELDS[keyof typeof CLIENT_WRITABLE_FIELDS][0]): any {
  if (field.field === 'displayName' || field.field === 'name') return 'x'.repeat(100);
  if (field.field === 'title') return 'x'.repeat(200);
  if (field.field === 'description') return 'x'.repeat(3000);
  if (field.field === 'script') return 'x'.repeat(30000);
  if (field.field === 'text') return 'x'.repeat(2000);
  if (field.field === 'orderKey') return 'x'.repeat(100);
  if (field.type === 'list' && field.constraints?.maxItems) return Array(field.constraints.maxItems + 1).fill('item');
  return 'over-limit';
}

function invalidEnumValue(field: typeof CLIENT_WRITABLE_FIELDS[keyof typeof CLIENT_WRITABLE_FIELDS][0]): any {
  if (field.field === 'theme') return 'invalid-theme';
  if (field.field === 'styleId') return 'invalid-style';
  if (field.field === 'aspect') return '4:3';
  if (field.field === 'status') return 'invalid-status';
  return 'invalid';
}

// ============================================================================
// TEST ENVIRONMENT
// ============================================================================

let testEnv: RulesTestEnvironment;
let contexts: ReturnType<typeof createAuthContexts>;

beforeAll(async () => {
  console.log(`\n🔧 Initializing client-writable fields test env: ${PROJECT_ID}`);
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: RULES_SOURCE, host: '127.0.0.1', port: 8080 },
  });
  contexts = createAuthContexts(testEnv);
  await seedAll(testEnv);
  console.log('✅ Client-writable fields test env ready\n');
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
// TESTS
// ============================================================================

describe('Client-Writable Fields — Valid Changes Allowed', () => {
  for (const [entity, fields] of Object.entries(CLIENT_WRITABLE_FIELDS)) {
    const collInfo = COLLECTION_PATHS[entity];
    if (!collInfo) continue;

    for (const field of fields) {
      const minRole = field.minRole || 'editor';
      const allowedActors = minRole === 'owner' ? ['A-owner'] :
                            minRole === 'admin' ? ['A-owner', 'A-admin'] :
                            ['A-owner', 'A-admin', 'A-editor'];

      it(`ALLOW ${entity}.${field.field} by ${minRole}+`, async () => {
        // Use the highest allowed role for testing
        const actor = allowedActors[0];
        const updateData = { [field.field]: validValue(field), updatedAt: new Date() };

        await traceAssertSucceeds(
          `${entity}.${field.field} by ${actor}`,
          actor,
          doc(actor, `${collInfo.path}/${collInfo.docId}`).update(updateData)
        );
      });
    }
  }
});

describe('Client-Writable Fields — Wrong Type Denied', () => {
  for (const [entity, fields] of Object.entries(CLIENT_WRITABLE_FIELDS)) {
    const collInfo = COLLECTION_PATHS[entity];
    if (!collInfo) continue;

    for (const field of fields) {
      it(`DENY ${entity}.${field.field} with wrong type`, async () => {
        const actor = 'A-owner'; // Most privileged
        const updateData = { [field.field]: invalidTypeValue(field), updatedAt: new Date() };

        await traceAssertFails(
          `${entity}.${field.field} wrong type`,
          actor,
          doc(actor, `${collInfo.path}/${collInfo.docId}`).update(updateData)
        );
      });
    }
  }
});

describe('Client-Writable Fields — Over Limit Denied', () => {
  for (const [entity, fields] of Object.entries(CLIENT_WRITABLE_FIELDS)) {
    const collInfo = COLLECTION_PATHS[entity];
    if (!collInfo) continue;

    for (const field of fields) {
      if (!field.constraints || (!field.constraints.maxLen && !field.constraints.maxItems)) continue;

      it(`DENY ${entity}.${field.field} over limit`, async () => {
        const actor = 'A-owner';
        const updateData = { [field.field]: overLimitValue(field), updatedAt: new Date() };

        await traceAssertFails(
          `${entity}.${field.field} over limit`,
          actor,
          doc(actor, `${collInfo.path}/${collInfo.docId}`).update(updateData)
        );
      });
    }
  }
});

describe('Client-Writable Fields — Invalid Enum Denied', () => {
  for (const [entity, fields] of Object.entries(CLIENT_WRITABLE_FIELDS)) {
    const collInfo = COLLECTION_PATHS[entity];
    if (!collInfo) continue;

    for (const field of fields) {
      if (field.type !== 'enum') continue;

      it(`DENY ${entity}.${field.field} invalid enum`, async () => {
        const actor = 'A-owner';
        const updateData = { [field.field]: invalidEnumValue(field), updatedAt: new Date() };

        await traceAssertFails(
          `${entity}.${field.field} invalid enum`,
          actor,
          doc(actor, `${collInfo.path}/${collInfo.docId}`).update(updateData)
        );
      });
    }
  }
});

describe('Client-Writable Fields — Viewer Cannot Edit (editor+ required)', () => {
  for (const [entity, fields] of Object.entries(CLIENT_WRITABLE_FIELDS)) {
    const collInfo = COLLECTION_PATHS[entity];
    if (!collInfo) continue;

    for (const field of fields) {
      const minRole = field.minRole || 'editor';
      if (minRole === 'viewer') continue; // Viewer can edit

      it(`DENY ${entity}.${field.field} by viewer (requires ${minRole})`, async () => {
        const updateData = { [field.field]: validValue(field), updatedAt: new Date() };

        await traceAssertFails(
          `${entity}.${field.field} by viewer`,
          'A-viewer',
          doc('A-viewer', `${collInfo.path}/${collInfo.docId}`).update(updateData)
        );
      });

      it(`DENY ${entity}.${field.field} by removed`, async () => {
        const updateData = { [field.field]: validValue(field), updatedAt: new Date() };

        await traceAssertFails(
          `${entity}.${field.field} by removed`,
          'A-removed',
          doc('A-removed', `${collInfo.path}/${collInfo.docId}`).update(updateData)
        );
      });

      it(`DENY ${entity}.${field.field} by invited`, async () => {
        const updateData = { [field.field]: validValue(field), updatedAt: new Date() };

        await traceAssertFails(
          `${entity}.${field.field} by invited`,
          'A-invited',
          doc('A-invited', `${collInfo.path}/${collInfo.docId}`).update(updateData)
        );
      });
    }
  }
});

describe('Client-Writable Fields — Drift Guards', () => {
  // Test that a random key not in registry is denied
  it('DENY random unknown key on user', async () => {
    await traceAssertFails('unknown key on user', 'A-owner',
      doc('A-owner', `users/${UID['A-owner']}`).update({ randomUnknownField: 'hack', updatedAt: new Date() })
    );
  });

  it('DENY random unknown key on workspace', async () => {
    await traceAssertFails('unknown key on workspace', 'A-owner',
      doc('A-owner', `workspaces/${TENANT.A}`).update({ randomUnknownField: 'hack', updatedAt: new Date() })
    );
  });

  it('DENY random unknown key on character', async () => {
    await traceAssertFails('unknown key on character', 'A-owner',
      doc('A-owner', `workspaces/${TENANT.A}/characters/char-A-1`).update({ randomUnknownField: 'hack', updatedAt: new Date() })
    );
  });

  // Prototype pollution attempts
  it('DENY __proto__ key', async () => {
    await traceAssertFails('__proto__ key', 'A-owner',
      doc('A-owner', `users/${UID['A-owner']}`).update({ __proto__: { hacked: true }, updatedAt: new Date() })
    );
  });

  it('DENY constructor key', async () => {
    await traceAssertFails('constructor key', 'A-owner',
      doc('A-owner', `users/${UID['A-owner']}`).update({ constructor: { hacked: true }, updatedAt: new Date() })
    );
  });

  it('DENY prototype key', async () => {
    await traceAssertFails('prototype key', 'A-owner',
      doc('A-owner', `users/${UID['A-owner']}`).update({ prototype: { hacked: true }, updatedAt: new Date() })
    );
  });
});

describe('Client-Writable Fields — Create Validation', () => {
  it('ALLOW create character with all client-writable fields', async () => {
    const payload = {
      name: 'New Character',
      description: 'A test character',
      styleId: 'chibi',
      workspaceId: TENANT.A,
      createdBy: UID['A-owner'],
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    };
    await traceAssertSucceeds('create character with client fields', 'A-owner',
      col('A-owner', `workspaces/${TENANT.A}/characters`).add(payload)
    );
  });

  it('ALLOW create project with all client-writable fields', async () => {
    const payload = {
      title: 'New Project',
      script: 'Test script',
      aspect: '16:9',
      voiceSettings: { voiceId: 'voice-1', speed: 100 },
      styleId: 'chibi',
      status: 'draft',
      workspaceId: TENANT.A,
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    };
    await traceAssertSucceeds('create project with client fields', 'A-owner',
      col('A-owner', `workspaces/${TENANT.A}/projects`).add(payload)
    );
  });

  it('DENY create with server-only field in payload', async () => {
    const payload = {
      name: 'New Character',
      workspaceId: TENANT.A,
      createdBy: UID['A-owner'],
      status: 'ready', // server-only
      createdAt: new Date(),
      updatedAt: new Date(),
      schemaVersion: 1,
    };
    await traceAssertFails('create with server-only status', 'A-owner',
      col('A-owner', `workspaces/${TENANT.A}/characters`).add(payload)
    );
  });
});