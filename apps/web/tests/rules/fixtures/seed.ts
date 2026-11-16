/**
 * Deterministic seed data for cross-tenant rules testing.
 * Creates two identical tenants (A and B) plus deleted tenant C,
 * with all entity types and all actor roles.
 */

import { RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { getFirestore, Timestamp, writeBatch } from 'firebase/firestore';
import { TENANT, UID, ACTORS } from './actors';

// ============================================================================
// CONSTANTS
// ============================================================================

const NOW = Timestamp.fromDate(new Date('2025-01-15T12:00:00.000Z'));
const YESTERDAY = Timestamp.fromDate(new Date('2025-01-14T12:00:00.000Z'));

const TENANTS = [TENANT.A, TENANT.B] as const;
const DELETED_TENANT = TENANT.C;

// ============================================================================
// SEED HELPERS
// ============================================================================

function batchWrite(db: any, writes: Array<{ ref: any; data: any }>) {
  const batch = writeBatch(db);
  for (const w of writes) {
    batch.set(w.ref, w.data);
  }
  return batch.commit();
}

async function seedCollection(db: any, collection: string, docs: Record<string, any>) {
  const writes = Object.entries(docs).map(([id, data]) => ({
    ref: db.collection(collection).doc(id),
    data,
  }));
  await batchWrite(db, writes);
}

// ============================================================================
// MAIN SEED FUNCTION
// ============================================================================

export async function seedAll(env: RulesTestEnvironment): Promise<void> {
  const adminDb = env.withSecurityRulesDisabled ? env.withSecurityRulesDisabled() : env.authenticatedContext('admin').firestore();
  const db = getFirestore(adminDb.app);

  console.log('🌱 Seeding test data...');

  // 1. WORKSPACES
  await seedWorkspaces(db);

  // 2. MEMBERS
  await seedMembers(db);

  // 3. USERS (for all actors)
  await seedUsers(db);

  // 4. CHARACTERS + PROFILE VERSIONS
  await seedCharacters(db);

  // 5. SERIES
  await seedSeries(db);

  // 6. PROJECTS + SCENES
  await seedProjects(db);

  // 7. ASSETS
  await seedAssets(db);

  // 8. JOBS
  await seedJobs(db);

  // 9. CREDIT LEDGER
  await seedCreditLedger(db);

  // 10. NOTIFICATIONS
  await seedNotifications(db);

  // 11. GLOBAL CATALOGS
  await seedGlobalCatalogs(db);

  // 12. LIVE WAITLIST DATA
  await seedWaitlist(db);

  console.log('✅ Seeding complete');
}

async function seedWorkspaces(db: any) {
  console.log('  📦 Workspaces...');
  await seedCollection(db, 'workspaces', {
    [TENANT.A]: {
      name: 'Tenant A Workspace',
      ownerUid: UID['A-owner'],
      plan: 'pro',
      credits: { balance: 5000, reserved: 100, monthlyAllowance: 2000, resetAt: NOW },
      billing: { status: 'active', cancelAtPeriodEnd: false },
      limits: { maxConcurrentJobs: 5, maxResolution: 1080, watermark: false, maxCharacters: 100 },
      region: 'us-central1',
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [TENANT.B]: {
      name: 'Tenant B Workspace',
      ownerUid: UID['B-owner'],
      plan: 'creator',
      credits: { balance: 1000, reserved: 50, monthlyAllowance: 500, resetAt: NOW },
      billing: { status: 'active', cancelAtPeriodEnd: false },
      limits: { maxConcurrentJobs: 2, maxResolution: 720, watermark: false, maxCharacters: 100 },
      region: 'us-central1',
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [DELETED_TENANT]: {
      name: 'Deleted Workspace',
      ownerUid: UID['deleted-user'],
      plan: 'free',
      credits: { balance: 0, reserved: 0, monthlyAllowance: 50, resetAt: NOW },
      billing: { status: 'none', cancelAtPeriodEnd: false },
      limits: { maxConcurrentJobs: 1, maxResolution: 480, watermark: true, maxCharacters: 100 },
      deletedAt: NOW,
      createdAt: YESTERDAY,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });
}

async function seedMembers(db: any) {
  console.log('  👥 Members...');

  const memberDocs: Record<string, any> = {};

  // Tenant A members
  for (const actor of ACTORS) {
    const role = actor.roles['ws-A'];
    if (role !== 'none') {
      memberDocs[`workspaces/${TENANT.A}/members/${actor.uid}`] = {
        uid: actor.uid,
        workspaceId: TENANT.A,
        role,
        status: role === 'removed' ? 'removed' : role === 'invited' ? 'invited' : 'active',
        joinedAt: NOW,
        createdAt: NOW,
        updatedAt: NOW,
        schemaVersion: 1,
      };
    }
  }

  // Tenant B members
  for (const actor of ACTORS) {
    const role = actor.roles['ws-B'];
    if (role !== 'none') {
      memberDocs[`workspaces/${TENANT.B}/members/${actor.uid}`] = {
        uid: actor.uid,
        workspaceId: TENANT.B,
        role,
        status: role === 'removed' ? 'removed' : role === 'invited' ? 'invited' : 'active',
        joinedAt: NOW,
        createdAt: NOW,
        updatedAt: NOW,
        schemaVersion: 1,
      };
    }
  }

  // Deleted tenant C members (just the owner)
  memberDocs[`workspaces/${DELETED_TENANT}/members/${UID['deleted-user']}`] = {
    uid: UID['deleted-user'],
    workspaceId: DELETED_TENANT,
    role: 'owner',
    status: 'active',
    joinedAt: YESTERDAY,
    createdAt: YESTERDAY,
    updatedAt: NOW,
    schemaVersion: 1,
  };

  // Convert to flat collection writes
  const writes: Array<{ ref: any; data: any }> = [];
  for (const [path, data] of Object.entries(memberDocs)) {
    const [, , ws, , memberId] = path.split('/');
    writes.push({
      ref: db.collection('workspaces').doc(ws).collection('members').doc(memberId),
      data,
    });
  }

  await batchWrite(db, writes);
}

async function seedUsers(db: any) {
  console.log('  👤 Users...');
  await seedCollection(db, 'users', {
    [UID['A-owner']]: {
      id: UID['A-owner'],
      email: 'owner-a@test.com',
      emailVerified: true,
      displayName: 'Owner A',
      photoUrl: 'https://example.com/owner-a.png',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.A,
      authProviders: ['google'],
      onboarding: { done: true, step: 5, goal: 'Create videos', platform: 'YouTube' },
      flags: {},
      legal: { termsVersion: '1', privacyVersion: '1', acceptedAt: NOW },
      marketingOptIn: false,
      lastLoginAt: NOW,
      attribution: { utmSource: 'test', utmMedium: 'test', utmCampaign: 'test' },
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['A-admin']]: {
      id: UID['A-admin'],
      email: 'admin-a@test.com',
      emailVerified: true,
      displayName: 'Admin A',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.A,
      authProviders: ['google'],
      onboarding: { done: true, step: 3 },
      flags: {},
      marketingOptIn: true,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['A-editor']]: {
      id: UID['A-editor'],
      email: 'editor-a@test.com',
      emailVerified: true,
      displayName: 'Editor A',
      locale: 'en',
      theme: 'dark',
      defaultWorkspaceId: TENANT.A,
      authProviders: ['password'],
      onboarding: { done: true, step: 2 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['A-viewer']]: {
      id: UID['A-viewer'],
      email: 'viewer-a@test.com',
      emailVerified: true,
      displayName: 'Viewer A',
      locale: 'en',
      theme: 'light',
      defaultWorkspaceId: TENANT.A,
      authProviders: ['google'],
      onboarding: { done: true, step: 1 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['A-removed']]: {
      id: UID['A-removed'],
      email: 'removed-a@test.com',
      emailVerified: true,
      displayName: 'Removed A',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.A,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['A-invited']]: {
      id: UID['A-invited'],
      email: 'invited-a@test.com',
      emailVerified: false,
      displayName: 'Invited A',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.A,
      authProviders: ['google'],
      onboarding: { done: false, step: 0 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },

    // Tenant B users
    [UID['B-owner']]: {
      id: UID['B-owner'],
      email: 'owner-b@test.com',
      emailVerified: true,
      displayName: 'Owner B',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.B,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['B-admin']]: {
      id: UID['B-admin'],
      email: 'admin-b@test.com',
      emailVerified: true,
      displayName: 'Admin B',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.B,
      authProviders: ['password'],
      onboarding: { done: true, step: 3 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['B-editor']]: {
      id: UID['B-editor'],
      email: 'editor-b@test.com',
      emailVerified: true,
      displayName: 'Editor B',
      locale: 'en',
      theme: 'dark',
      defaultWorkspaceId: TENANT.B,
      authProviders: ['google'],
      onboarding: { done: true, step: 2 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['B-viewer']]: {
      id: UID['B-viewer'],
      email: 'viewer-b@test.com',
      emailVerified: true,
      displayName: 'Viewer B',
      locale: 'en',
      theme: 'light',
      defaultWorkspaceId: TENANT.B,
      authProviders: ['google'],
      onboarding: { done: true, step: 1 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['B-removed']]: {
      id: UID['B-removed'],
      email: 'removed-b@test.com',
      emailVerified: true,
      displayName: 'Removed B',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.B,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['B-invited']]: {
      id: UID['B-invited'],
      email: 'invited-b@test.com',
      emailVerified: false,
      displayName: 'Invited B',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.B,
      authProviders: ['google'],
      onboarding: { done: false, step: 0 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },

    // Cross-tenant users
    [UID['multi-A-owner-B-viewer']]: {
      id: UID['multi-A-owner-B-viewer'],
      email: 'multi@test.com',
      emailVerified: true,
      displayName: 'Multi Tenant User',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.A,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['multi2-A-removed-B-active']]: {
      id: UID['multi2-A-removed-B-active'],
      email: 'multi2@test.com',
      emailVerified: true,
      displayName: 'Multi Tenant User 2',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: TENANT.B,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },

    // Special users
    [UID['no-workspace']]: {
      id: UID['no-workspace'],
      email: 'noworkspace@test.com',
      emailVerified: true,
      displayName: 'No Workspace User',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: null,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    [UID['deleted-user']]: {
      id: UID['deleted-user'],
      email: 'deleted@test.com',
      emailVerified: true,
      displayName: 'Deleted User',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: DELETED_TENANT,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      marketingOptIn: false,
      createdAt: YESTERDAY,
      updatedAt: NOW,
      schemaVersion: 1,
      deletedAt: NOW,
    },
    [UID['impersonator']]: {
      id: UID['impersonator'],
      email: 'impersonator@test.com',
      emailVerified: true,
      displayName: 'Impersonator',
      locale: 'en',
      theme: 'system',
      defaultWorkspaceId: null,
      authProviders: ['google'],
      onboarding: { done: true, step: 5 },
      flags: {},
      marketingOptIn: false,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });
}

async function seedCharacters(db: any) {
  console.log('  🎭 Characters...');
  const charsA = {
    'char-A-1': {
      id: 'char-A-1',
      workspaceId: TENANT.A,
      name: 'Character A1',
      description: 'First character in tenant A',
      styleId: 'chibi',
      status: 'ready',
      activeProfileVersion: 1,
      thumbnailAssetId: 'asset-A-thumb-1',
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'char-A-2': {
      id: 'char-A-2',
      workspaceId: TENANT.A,
      name: 'Character A2',
      description: 'Second character in tenant A',
      styleId: 'comic',
      status: 'ready',
      activeProfileVersion: 1,
      thumbnailAssetId: 'asset-A-thumb-2',
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  };

  const charsB = {
    'char-B-1': {
      id: 'char-B-1',
      workspaceId: TENANT.B,
      name: 'Character B1',
      description: 'First character in tenant B',
      styleId: 'pixel',
      status: 'ready',
      activeProfileVersion: 1,
      thumbnailAssetId: 'asset-B-thumb-1',
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'char-B-2': {
      id: 'char-B-2',
      workspaceId: TENANT.B,
      name: 'Character B2',
      description: 'Second character in tenant B',
      styleId: 'watercolor',
      status: 'generating',
      activeProfileVersion: 0,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  };

  await seedCollection(db, `workspaces/${TENANT.A}/characters`, charsA);
  await seedCollection(db, `workspaces/${TENANT.B}/characters`, charsB);

  // Profile versions
  const pvA = {
    '1': {
      version: 1,
      createdBy: UID['A-owner'],
      createdAt: NOW,
      contentHash: 'hash-A-char-1-v1',
      structuredDescription: { face: 'round', body: 'small', outfit: 'hoodie', colors: ['#ff0000', '#00ff00'] },
      referenceAssetIds: ['asset-A-ref-1', 'asset-A-ref-2'],
      negativeConstraints: ['no glasses', 'no hat'],
      schemaVersion: 1,
    },
  };

  const pvB = {
    '1': {
      version: 1,
      createdBy: UID['B-owner'],
      createdAt: NOW,
      contentHash: 'hash-B-char-1-v1',
      structuredDescription: { face: 'angular', body: 'tall', outfit: 'suit', colors: ['#0000ff', '#ffff00'] },
      referenceAssetIds: ['asset-B-ref-1'],
      negativeConstraints: [],
      schemaVersion: 1,
    },
  };

  await seedCollection(db, `workspaces/${TENANT.A}/characters/char-A-1/profileVersions`, pvA);
  await seedCollection(db, `workspaces/${TENANT.B}/characters/char-B-1/profileVersions`, pvB);
}

async function seedSeries(db: any) {
  console.log('  📺 Series...');
  await seedCollection(db, `workspaces/${TENANT.A}/series`, {
    'series-A-1': {
      id: 'series-A-1',
      workspaceId: TENANT.A,
      title: 'Series A1',
      characterIds: ['char-A-1', 'char-A-2'],
      styleId: 'chibi',
      episodeCount: 3,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });

  await seedCollection(db, `workspaces/${TENANT.B}/series`, {
    'series-B-1': {
      id: 'series-B-1',
      workspaceId: TENANT.B,
      title: 'Series B1',
      characterIds: ['char-B-1'],
      styleId: 'pixel',
      episodeCount: 1,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });
}

async function seedProjects(db: any) {
  console.log('  🎬 Projects...');
  await seedCollection(db, `workspaces/${TENANT.A}/projects`, {
    'proj-A-1': {
      id: 'proj-A-1',
      workspaceId: TENANT.A,
      title: 'Project A1',
      seriesId: 'series-A-1',
      characterIds: ['char-A-1', 'char-A-2'],
      script: 'Scene 1: Character A1 enters...\nScene 2: Character A2 responds...',
      aspect: '16:9',
      voiceSettings: { voiceId: 'voice-1', speed: 100, consistency: 80 },
      styleId: 'chibi',
      status: 'draft',
      version: 1,
      sceneCount: 2,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'proj-A-2': {
      id: 'proj-A-2',
      workspaceId: TENANT.A,
      title: 'Project A2',
      seriesId: 'series-A-1',
      characterIds: ['char-A-1'],
      script: 'Short project...',
      aspect: '9:16',
      voiceSettings: { voiceId: 'voice-2', speed: 110, consistency: 90 },
      styleId: 'comic',
      status: 'archived',
      version: 2,
      sceneCount: 1,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });

  await seedCollection(db, `workspaces/${TENANT.B}/projects`, {
    'proj-B-1': {
      id: 'proj-B-1',
      workspaceId: TENANT.B,
      title: 'Project B1',
      seriesId: 'series-B-1',
      characterIds: ['char-B-1'],
      script: 'Tenant B project...',
      aspect: '16:9',
      voiceSettings: { voiceId: 'voice-1', speed: 100, consistency: 80 },
      styleId: 'pixel',
      status: 'draft',
      version: 1,
      sceneCount: 1,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });

  // Scenes
  await seedCollection(db, `workspaces/${TENANT.A}/projects/proj-A-1/scenes`, {
    'scene-A-1': {
      id: 'scene-A-1',
      projectId: 'proj-A-1',
      orderKey: 'a',
      text: 'Character A1 enters the room',
      durationSec: 10,
      backgroundRef: 'asset-A-bg-1',
      characterId: 'char-A-1',
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'scene-A-2': {
      id: 'scene-A-2',
      projectId: 'proj-A-1',
      orderKey: 'b',
      text: 'Character A2 responds with a smile',
      durationSec: 15,
      backgroundRef: 'asset-A-bg-1',
      characterId: 'char-A-2',
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });

  await seedCollection(db, `workspaces/${TENANT.B}/projects/proj-B-1/scenes`, {
    'scene-B-1': {
      id: 'scene-B-1',
      projectId: 'proj-B-1',
      orderKey: 'a',
      text: 'Character B1 walks in',
      durationSec: 8,
      backgroundRef: 'asset-B-bg-1',
      characterId: 'char-B-1',
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });
}

async function seedAssets(db: any) {
  console.log('  🖼️ Assets...');
  await seedCollection(db, 'assets', {
    'asset-A-thumb-1': {
      id: 'asset-A-thumb-1',
      workspaceId: TENANT.A,
      sha256: 'sha-A-thumb-1',
      storageKey: 'assets/tenant-A/thumb-1.png',
      type: 'reference_image',
      createdBy: UID['A-owner'],
      moderation: { status: 'approved', reviewedAt: NOW, reviewedBy: 'system' },
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'asset-A-thumb-2': {
      id: 'asset-A-thumb-2',
      workspaceId: TENANT.A,
      sha256: 'sha-A-thumb-2',
      storageKey: 'assets/tenant-A/thumb-2.png',
      type: 'reference_image',
      createdBy: UID['A-owner'],
      moderation: { status: 'approved', reviewedAt: NOW, reviewedBy: 'system' },
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'asset-B-thumb-1': {
      id: 'asset-B-thumb-1',
      workspaceId: TENANT.B,
      sha256: 'sha-B-thumb-1',
      storageKey: 'assets/tenant-B/thumb-1.png',
      type: 'reference_image',
      createdBy: UID['B-owner'],
      moderation: { status: 'approved', reviewedAt: NOW, reviewedBy: 'system' },
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'asset-A-ref-1': {
      id: 'asset-A-ref-1',
      workspaceId: TENANT.A,
      sha256: 'sha-A-ref-1',
      storageKey: 'assets/tenant-A/ref-1.png',
      type: 'reference_image',
      createdBy: UID['A-owner'],
      moderation: { status: 'approved', reviewedAt: NOW, reviewedBy: 'system' },
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'asset-A-ref-2': {
      id: 'asset-A-ref-2',
      workspaceId: TENANT.A,
      sha256: 'sha-A-ref-2',
      storageKey: 'assets/tenant-A/ref-2.png',
      type: 'reference_image',
      createdBy: UID['A-owner'],
      moderation: { status: 'approved', reviewedAt: NOW, reviewedBy: 'system' },
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'asset-B-ref-1': {
      id: 'asset-B-ref-1',
      workspaceId: TENANT.B,
      sha256: 'sha-B-ref-1',
      storageKey: 'assets/tenant-B/ref-1.png',
      type: 'reference_image',
      createdBy: UID['B-owner'],
      moderation: { status: 'approved', reviewedAt: NOW, reviewedBy: 'system' },
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'asset-A-bg-1': {
      id: 'asset-A-bg-1',
      workspaceId: TENANT.A,
      sha256: 'sha-A-bg-1',
      storageKey: 'assets/tenant-A/bg-1.png',
      type: 'reference_image',
      createdBy: UID['A-owner'],
      moderation: { status: 'approved', reviewedAt: NOW, reviewedBy: 'system' },
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'asset-B-bg-1': {
      id: 'asset-B-bg-1',
      workspaceId: TENANT.B,
      sha256: 'sha-B-bg-1',
      storageKey: 'assets/tenant-B/bg-1.png',
      type: 'reference_image',
      createdBy: UID['B-owner'],
      moderation: { status: 'approved', reviewedAt: NOW, reviewedBy: 'system' },
      expiresAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });
}

async function seedJobs(db: any) {
  console.log('  ⚙️ Jobs...');
  await seedCollection(db, 'jobs', {
    'job-A-1': {
      id: 'job-A-1',
      workspaceId: TENANT.A,
      type: 'episode_render',
      projectId: 'proj-A-1',
      characterId: null,
      status: 'succeeded',
      steps: {
        plan_scenes: { status: 'succeeded', attempts: 1, startedAt: NOW, endedAt: NOW, costMicros: 10000, provider: 'openai' },
        keyframe: { status: 'succeeded', attempts: 1, startedAt: NOW, endedAt: NOW, costMicros: 50000, provider: 'stable-diffusion' },
        clip: { status: 'succeeded', attempts: 1, startedAt: NOW, endedAt: NOW, costMicros: 100000, provider: 'runway' },
        voice: { status: 'succeeded', attempts: 1, startedAt: NOW, endedAt: NOW, costMicros: 20000, provider: 'elevenlabs' },
        compose: { status: 'succeeded', attempts: 1, startedAt: NOW, endedAt: NOW, costMicros: 5000, provider: 'ffmpeg' },
        qa_moderation: { status: 'succeeded', attempts: 1, startedAt: NOW, endedAt: NOW, costMicros: 0, provider: 'internal' },
        finalize: { status: 'succeeded', attempts: 1, startedAt: NOW, endedAt: NOW, costMicros: 0, provider: 'internal' },
      },
      progress: 100,
      quoteId: 'quote-A-1',
      creditsReserved: 50,
      creditsCommitted: 45,
      creditsReleased: 5,
      costEstimateMicros: 200000,
      costActualMicros: 185000,
      idempotencyKey: 'idem-A-1',
      traceId: 'trace-A-1',
      lease: null,
      error: null,
      requestedBy: UID['A-owner'],
      queuedAt: NOW,
      startedAt: NOW,
      endedAt: NOW,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
    'job-B-1': {
      id: 'job-B-1',
      workspaceId: TENANT.B,
      type: 'character_candidates',
      projectId: null,
      characterId: 'char-B-1',
      status: 'running',
      steps: {
        plan_scenes: { status: 'skipped', attempts: 0 },
        keyframe: { status: 'running', attempts: 1, startedAt: NOW, costMicros: 0, provider: 'stable-diffusion' },
        clip: { status: 'pending', attempts: 0 },
        voice: { status: 'pending', attempts: 0 },
        compose: { status: 'pending', attempts: 0 },
        qa_moderation: { status: 'pending', attempts: 0 },
        finalize: { status: 'pending', attempts: 0 },
      },
      progress: 30,
      quoteId: 'quote-B-1',
      creditsReserved: 20,
      creditsCommitted: 0,
      creditsReleased: 0,
      costEstimateMicros: 100000,
      costActualMicros: 0,
      idempotencyKey: 'idem-B-1',
      traceId: 'trace-B-1',
      lease: { workerId: 'worker-1', expiresAt: Timestamp.fromDate(new Date(Date.now() + 300000)) },
      error: null,
      requestedBy: UID['B-editor'],
      queuedAt: NOW,
      startedAt: NOW,
      endedAt: null,
      createdAt: NOW,
      updatedAt: NOW,
      schemaVersion: 1,
    },
  });
}

async function seedCreditLedger(db: any) {
  console.log('  💰 Credit Ledger...');
  await seedCollection(db, 'creditLedger', {
    'ledger-A-1': {
      id: 'ledger-A-1',
      workspaceId: TENANT.A,
      type: 'grant',
      amount: 2000,
      jobId: null,
      stripeEventId: 'evt_grant_A',
      idempotencyKey: 'grant:A:monthly',
      actor: { type: 'system', id: 'system:billing' },
      reason: 'monthly_allowance',
      balanceAfter: 5000,
      reservedAfter: 100,
      createdAt: NOW,
      schemaVersion: 1,
    },
    'ledger-A-2': {
      id: 'ledger-A-2',
      workspaceId: TENANT.A,
      type: 'reserve',
      amount: 50,
      jobId: 'job-A-1',
      stripeEventId: null,
      idempotencyKey: 'reserve:job-A-1',
      actor: { type: 'user', id: UID['A-owner'] },
      reason: 'job_reservation',
      balanceAfter: 5000,
      reservedAfter: 150,
      createdAt: NOW,
      schemaVersion: 1,
    },
    'ledger-B-1': {
      id: 'ledger-B-1',
      workspaceId: TENANT.B,
      type: 'grant',
      amount: 500,
      jobId: null,
      stripeEventId: 'evt_grant_B',
      idempotencyKey: 'grant:B:monthly',
      actor: { type: 'system', id: 'system:billing' },
      reason: 'monthly_allowance',
      balanceAfter: 1000,
      reservedAfter: 50,
      createdAt: NOW,
      schemaVersion: 1,
    },
  });
}

async function seedNotifications(db: any) {
  console.log('  🔔 Notifications...');
  // A-owner notifications
  await seedCollection(db, `users/${UID['A-owner']}/notifications`, {
    'notif-1': {
      id: 'notif-1',
      type: 'job_completed',
      title: 'Job Completed',
      message: 'Your render job finished',
      readAt: null,
      createdAt: NOW,
    },
    'notif-2': {
      id: 'notif-2',
      type: 'credit_low',
      title: 'Low Credits',
      message: 'Your balance is below 100',
      readAt: NOW,
      createdAt: YESTERDAY,
    },
  });

  // B-owner notifications
  await seedCollection(db, `users/${UID['B-owner']}/notifications`, {
    'notif-3': {
      id: 'notif-3',
      type: 'job_completed',
      title: 'Job Completed',
      message: 'Your render job finished',
      readAt: null,
      createdAt: NOW,
    },
  });
}

async function seedGlobalCatalogs(db: any) {
  console.log('  📚 Global Catalogs...');
  await seedCollection(db, 'voices', {
    'voice-1': { id: 'voice-1', name: 'Voice 1', language: 'en', gender: 'neutral', sampleUrl: 'https://example.com/voice1.mp3', createdAt: NOW },
    'voice-2': { id: 'voice-2', name: 'Voice 2', language: 'es', gender: 'female', sampleUrl: 'https://example.com/voice2.mp3', createdAt: NOW },
  });

  await seedCollection(db, 'templates', {
    'template-1': { id: 'template-1', name: 'Intro Template', description: 'Standard intro', category: 'intro', createdAt: NOW },
    'template-2': { id: 'template-2', name: 'Outro Template', description: 'Standard outro', category: 'outro', createdAt: NOW },
  });

  await seedCollection(db, 'plans', {
    'free': { id: 'free', name: 'Free', monthlyCredits: 50, maxConcurrentJobs: 1, maxResolution: 480, price: 0, createdAt: NOW },
    'creator': { id: 'creator', name: 'Creator', monthlyCredits: 500, maxConcurrentJobs: 2, maxResolution: 720, price: 19, createdAt: NOW },
    'pro': { id: 'pro', name: 'Pro', monthlyCredits: 2000, maxConcurrentJobs: 5, maxResolution: 1080, price: 49, createdAt: NOW },
    'studio': { id: 'studio', name: 'Studio', monthlyCredits: 10000, maxConcurrentJobs: 10, maxResolution: 2160, price: 199, createdAt: NOW },
  });
}

async function seedWaitlist(db: any) {
  console.log('  📝 Waitlist (live collections)...');
  await seedCollection(db, 'waitlist', {
    'test-a@test.com': {
      email: 'test-a@test.com',
      idea: 'mascot',
      useCase: 'YouTube Shorts',
      pricePick: 'Founder Pass',
      utm_source: 'twitter',
      utm_medium: 'social',
      utm_campaign: 'launch',
      referrer: 'https://twitter.com',
      createdAt: NOW,
    },
    'test-b@test.com': {
      email: 'test-b@test.com',
      idea: 'bhasha',
      useCase: 'Multilingual content',
      pricePick: 'Studio Pro',
      utm_source: 'google',
      utm_medium: 'search',
      utm_campaign: 'launch',
      referrer: 'https://google.com',
      createdAt: NOW,
    },
  });

  await seedCollection(db, 'views', {
    'view-1': {
      idea: 'mascot',
      utm_source: 'twitter',
      utm_medium: 'social',
      utm_campaign: 'launch',
      referrer: 'https://twitter.com',
      createdAt: NOW,
    },
    'view-2': {
      idea: 'bhasha',
      utm_source: 'google',
      utm_medium: 'search',
      utm_campaign: 'launch',
      referrer: 'https://google.com',
      createdAt: NOW,
    },
  });
}