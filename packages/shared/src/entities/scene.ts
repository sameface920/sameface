/**
 * Scene entity — Firestore path: projects/{projectId}/scenes/{sceneId}
 */
import { z } from 'zod';
import {
  SceneIdSchema,
  ProjectIdSchema,
  CharacterIdSchema,
  AssetIdSchema,
} from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { orderKeySchema } from '../primitives/fractional-index.js';
import { ModerationStatusSchema } from '../enums/statuses.js';
import {
  SCHEMA_VERSION_CURRENT,
  SCENE_TEXT_MAX,
  SCENE_DURATION_SEC_MIN,
  SCENE_DURATION_SEC_MAX,
} from '../limits.js';

// ---------------------------------------------------------------------------
// Stored document
// ---------------------------------------------------------------------------

export const SceneDocSchema = z
  .object({
    id: SceneIdSchema.describe('Scene identifier.'),
    projectId: ProjectIdSchema.describe('Parent project ID.'),
    orderKey: orderKeySchema.describe('Fractional index for ordering scenes.'),
    text: z
      .string()
      .max(SCENE_TEXT_MAX)
      .describe(`Scene narration/dialogue text. Max ${SCENE_TEXT_MAX} chars. PII.`),
    durationSec: z
      .number()
      .int()
      .min(SCENE_DURATION_SEC_MIN, 'number.too_small')
      .max(SCENE_DURATION_SEC_MAX, 'number.too_large')
      .describe(
        `Scene duration in integer seconds (${SCENE_DURATION_SEC_MIN}–${SCENE_DURATION_SEC_MAX}).`
      ),
    backgroundRef: z
      .string()
      .max(500)
      .nullable()
      .describe('Background reference description or asset key. Nullable.'),
    keyframeAssetId: AssetIdSchema.nullable().describe(
      'Generated keyframe asset. Null until generated.'
    ),
    clipAssetId: AssetIdSchema.nullable().describe(
      'Generated video clip asset. Null until generated.'
    ),
    voiceAssetId: AssetIdSchema.nullable().describe(
      'Generated voice audio asset. Null until generated.'
    ),
    characterId: CharacterIdSchema.nullable().describe(
      'Character featured in this scene. Nullable.'
    ),
    moderation: z
      .object({
        status: ModerationStatusSchema.describe('Moderation decision for this scene.'),
        reason: z.string().max(500).optional().describe('Reason if flagged or blocked.'),
      })
      .describe('Content moderation state.'),
    createdAt: TimestampSchema.describe('Creation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe('Scene document (Firestore: projects/{projectId}/scenes/{sceneId}).');

export type SceneDoc = z.infer<typeof SceneDocSchema>;

// ---------------------------------------------------------------------------
// Create input
// ---------------------------------------------------------------------------

export const SceneCreateInputSchema = SceneDocSchema.omit({
  id: true,
  projectId: true,
  keyframeAssetId: true,
  clipAssetId: true,
  voiceAssetId: true,
  moderation: true,
  createdAt: true,
  updatedAt: true,
  schemaVersion: true,
})
  .strict()
  .describe('Client input for creating a new scene.');

export type SceneCreateInput = z.infer<typeof SceneCreateInputSchema>;

// ---------------------------------------------------------------------------
// Update input
// ---------------------------------------------------------------------------

export const SceneUpdateInputSchema = z
  .object({
    orderKey: orderKeySchema.optional(),
    text: z.string().max(SCENE_TEXT_MAX).optional(),
    durationSec: z
      .number()
      .int()
      .min(SCENE_DURATION_SEC_MIN)
      .max(SCENE_DURATION_SEC_MAX)
      .optional(),
    backgroundRef: z.string().max(500).nullable().optional(),
    characterId: CharacterIdSchema.nullable().optional(),
  })
  .strict()
  .refine(
    (obj) => Object.values(obj).some((v) => v !== undefined),
    'update.empty_patch'
  )
  .describe('Client patch for a scene. At least one field required.');

export type SceneUpdateInput = z.infer<typeof SceneUpdateInputSchema>;

// ---------------------------------------------------------------------------
// Server-only fields
// ---------------------------------------------------------------------------

export const SCENE_SERVER_ONLY_FIELDS = [
  'id',
  'projectId',
  'keyframeAssetId',
  'clipAssetId',
  'voiceAssetId',
  'moderation',
  'createdAt',
  'updatedAt',
  'schemaVersion',
] as const;

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

export const SCENE_PII_FIELDS = ['text'] as const;
