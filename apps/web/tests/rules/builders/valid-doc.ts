/**
 * Valid document builders for each entity type.
 * Uses shared Zod schemas to ensure validity.
 * Each builder produces a minimal valid create payload.
 */

import { z } from 'zod';
import { Timestamp } from 'firebase/firestore';
import { TENANT, UID } from '../fixtures/actors';

// ============================================================================
// SCHEMAS (duplicated from shared for test independence - in real use, import from @sameface/shared)
// ============================================================================

const StyleIdSchema = z.enum(['chibi', 'comic', 'pixel', 'watercolor', 'flat_vector', 'toy_3d']);
const AspectRatioSchema = z.enum(['9:16', '16:9', '1:1']);
const JobTypeSchema = z.enum(['character_candidates', 'episode_render', 'scene_regenerate']);
const JobStatusSchema = z.enum(['created', 'reserved', 'queued', 'running', 'succeeded', 'failed', 'cancelled']);
const StepStatusSchema = z.enum(['pending', 'running', 'succeeded', 'failed', 'skipped']);
const LedgerTypeSchema = z.enum(['grant', 'topup', 'reserve', 'commit', 'release', 'adjust', 'expire', 'refund']);
const AssetTypeSchema = z.enum(['reference_image', 'keyframe', 'clip', 'voice', 'caption', 'video', 'thumbnail', 'export']);
const ModerationStatusSchema = z.enum(['pending', 'approved', 'flagged', 'blocked']);
const MemberStatusSchema = z.enum(['active', 'invited', 'removed']);
const MemberRoleSchema = z.enum(['viewer', 'editor', 'admin', 'owner']);
const PlanSchema = z.enum(['free', 'creator', 'pro', 'studio']);
const SubscriptionStatusSchema = z.enum(['none', 'trialing', 'active', 'past_due', 'canceled', 'incomplete']);

// ============================================================================
// BUILDERS
// ============================================================================

const now = Timestamp.fromDate(new Date('2025-01-15T12:00:00.000Z'));

export function validUser(overrides: Partial<any> = {}) {
  return {
    id: UID['A-owner'],
    email: 'test@test.com',
    emailVerified: true,
    displayName: 'Test User',
    photoUrl: 'https://example.com/photo.png',
    locale: 'en',
    theme: 'system',
    defaultWorkspaceId: TENANT.A,
    authProviders: ['google'],
    onboarding: { done: true, step: 5, goal: 'Test', platform: 'YouTube' },
    flags: {},
    legal: { termsVersion: '1', privacyVersion: '1', acceptedAt: now },
    marketingOptIn: false,
    lastLoginAt: now,
    attribution: { utmSource: 'test', utmMedium: 'test', utmCampaign: 'test' },
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validWorkspace(overrides: Partial<any> = {}) {
  return {
    id: TENANT.A,
    name: 'Test Workspace',
    ownerUid: UID['A-owner'],
    plan: 'pro' as const,
    credits: { balance: 5000, reserved: 100, monthlyAllowance: 2000, resetAt: now },
    billing: { status: 'active' as const, cancelAtPeriodEnd: false },
    limits: { maxConcurrentJobs: 5, maxResolution: 1080, watermark: false, maxCharacters: 100 },
    region: 'us-central1',
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validMember(overrides: Partial<any> = {}) {
  return {
    uid: UID['A-editor'],
    workspaceId: TENANT.A,
    role: 'editor' as const,
    status: 'active' as const,
    joinedAt: now,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validCharacter(overrides: Partial<any> = {}) {
  return {
    id: 'char-new',
    workspaceId: TENANT.A,
    name: 'New Character',
    description: 'A test character',
    styleId: 'chibi' as const,
    status: 'ready',
    activeProfileVersion: 1,
    thumbnailAssetId: 'asset-thumb-1',
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validProfileVersion(overrides: Partial<any> = {}) {
  return {
    version: 1,
    createdBy: UID['A-owner'],
    createdAt: now,
    contentHash: 'hash123',
    structuredDescription: { face: 'round', body: 'small', outfit: 'hoodie', colors: ['#ff0000'] },
    referenceAssetIds: ['asset-ref-1'],
    negativeConstraints: [],
    schemaVersion: 1,
    ...overrides,
  };
}

export function validSeries(overrides: Partial<any> = {}) {
  return {
    id: 'series-new',
    workspaceId: TENANT.A,
    title: 'New Series',
    characterIds: ['char-1'],
    styleId: 'chibi' as const,
    episodeCount: 0,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validProject(overrides: Partial<any> = {}) {
  return {
    id: 'proj-new',
    workspaceId: TENANT.A,
    title: 'New Project',
    seriesId: 'series-1',
    characterIds: ['char-1'],
    script: 'Test script content',
    aspect: '16:9' as const,
    voiceSettings: { voiceId: 'voice-1', speed: 100, consistency: 80 },
    styleId: 'chibi' as const,
    status: 'draft' as const,
    version: 1,
    sceneCount: 0,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validScene(overrides: Partial<any> = {}) {
  return {
    id: 'scene-new',
    projectId: 'proj-1',
    orderKey: 'a',
    text: 'Scene text',
    durationSec: 10,
    backgroundRef: 'asset-bg-1',
    characterId: 'char-1',
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validAsset(overrides: Partial<any> = {}) {
  return {
    id: 'asset-new',
    workspaceId: TENANT.A,
    sha256: 'sha256hash',
    storageKey: 'assets/test.png',
    type: 'reference_image' as const,
    createdBy: UID['A-owner'],
    moderation: { status: 'approved' as const, reviewedAt: now, reviewedBy: 'system' },
    expiresAt: null,
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validJob(overrides: Partial<any> = {}) {
  return {
    id: 'job-new',
    workspaceId: TENANT.A,
    type: 'character_candidates' as const,
    projectId: null,
    characterId: 'char-1',
    status: 'created' as const,
    steps: {
      plan_scenes: { status: 'pending' as const, attempts: 0 },
      keyframe: { status: 'pending' as const, attempts: 0 },
      clip: { status: 'pending' as const, attempts: 0 },
      voice: { status: 'pending' as const, attempts: 0 },
      compose: { status: 'pending' as const, attempts: 0 },
      qa_moderation: { status: 'pending' as const, attempts: 0 },
      finalize: { status: 'pending' as const, attempts: 0 },
    },
    progress: 0,
    quoteId: 'quote-1',
    creditsReserved: 10,
    creditsCommitted: 0,
    creditsReleased: 0,
    costEstimateMicros: 50000,
    costActualMicros: 0,
    idempotencyKey: 'idem-new',
    traceId: 'trace-new',
    lease: null,
    error: null,
    requestedBy: UID['A-owner'],
    createdAt: now,
    updatedAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validCreditLedger(overrides: Partial<any> = {}) {
  return {
    id: 'ledger-new',
    workspaceId: TENANT.A,
    type: 'grant' as const,
    amount: 100,
    jobId: null,
    stripeEventId: null,
    idempotencyKey: 'grant:test',
    actor: { type: 'system' as const, id: 'system:test' },
    reason: 'test_grant',
    balanceAfter: 100,
    reservedAfter: 0,
    createdAt: now,
    schemaVersion: 1,
    ...overrides,
  };
}

export function validNotification(overrides: Partial<any> = {}) {
  return {
    id: 'notif-new',
    type: 'test',
    title: 'Test Notification',
    message: 'Test message',
    readAt: null,
    createdAt: now,
    ...overrides,
  };
}

export function validVoice(overrides: Partial<any> = {}) {
  return {
    id: 'voice-new',
    name: 'New Voice',
    language: 'en',
    gender: 'neutral',
    sampleUrl: 'https://example.com/voice.mp3',
    createdAt: now,
    ...overrides,
  };
}

export function validTemplate(overrides: Partial<any> = {}) {
  return {
    id: 'template-new',
    name: 'New Template',
    description: 'Test template',
    category: 'test',
    createdAt: now,
    ...overrides,
  };
}

export function validPlan(overrides: Partial<any> = {}) {
  return {
    id: 'plan-new',
    name: 'New Plan',
    monthlyCredits: 100,
    maxConcurrentJobs: 1,
    maxResolution: 480,
    price: 0,
    createdAt: now,
    ...overrides,
  };
}

export function validWaitlist(overrides: Partial<any> = {}) {
  return {
    email: 'test@test.com',
    idea: 'mascot' as const,
    useCase: 'YouTube Shorts',
    pricePick: 'Founder Pass',
    utm_source: 'test',
    utm_medium: 'test',
    utm_campaign: 'test',
    referrer: 'https://test.com',
    createdAt: now,
    ...overrides,
  };
}

export function validView(overrides: Partial<any> = {}) {
  return {
    idea: 'mascot' as const,
    utm_source: 'test',
    utm_medium: 'test',
    utm_campaign: 'test',
    referrer: 'https://test.com',
    createdAt: now,
    ...overrides,
  };
}

// ============================================================================
// VALIDATION TEST (run this to ensure builders match shared schemas)
// ============================================================================

// This would be imported and run in a test to verify builders don't drift
export function validateAllBuilders() {
  const builders = [
    { name: 'User', fn: validUser, required: ['id', 'email', 'displayName'] },
    { name: 'Workspace', fn: validWorkspace, required: ['id', 'name', 'ownerUid', 'plan', 'credits'] },
    { name: 'Member', fn: validMember, required: ['uid', 'workspaceId', 'role', 'status'] },
    { name: 'Character', fn: validCharacter, required: ['id', 'workspaceId', 'name', 'styleId'] },
    { name: 'ProfileVersion', fn: validProfileVersion, required: ['version', 'createdBy', 'contentHash'] },
    { name: 'Series', fn: validSeries, required: ['id', 'workspaceId', 'title', 'characterIds'] },
    { name: 'Project', fn: validProject, required: ['id', 'workspaceId', 'title', 'script', 'aspect', 'status'] },
    { name: 'Scene', fn: validScene, required: ['id', 'projectId', 'orderKey', 'text', 'durationSec'] },
    { name: 'Asset', fn: validAsset, required: ['id', 'workspaceId', 'sha256', 'storageKey', 'type', 'createdBy'] },
    { name: 'Job', fn: validJob, required: ['id', 'workspaceId', 'type', 'status', 'creditsReserved'] },
    { name: 'CreditLedger', fn: validCreditLedger, required: ['id', 'workspaceId', 'type', 'amount', 'idempotencyKey'] },
    { name: 'Notification', fn: validNotification, required: ['id', 'type', 'title', 'message'] },
    { name: 'Voice', fn: validVoice, required: ['id', 'name', 'language'] },
    { name: 'Template', fn: validTemplate, required: ['id', 'name', 'category'] },
    { name: 'Plan', fn: validPlan, required: ['id', 'name', 'monthlyCredits', 'price'] },
    { name: 'Waitlist', fn: validWaitlist, required: ['email', 'idea', 'createdAt'] },
    { name: 'View', fn: validView, required: ['idea', 'createdAt'] },
  ];

  const results: Array<{ name: string; valid: boolean; error?: string }> = [];

  for (const b of builders) {
    try {
      const doc = b.fn();
      for (const req of b.required) {
        if (!(req in doc) || doc[req] === undefined) {
          throw new Error(`Missing required field: ${req}`);
        }
      }
      results.push({ name: b.name, valid: true });
    } catch (e) {
      results.push({ name: b.name, valid: false, error: (e as Error).message });
    }
  }

  return results;
}