/**
 * Project (Episode) entity — Firestore path: projects/{projectId}
 *
 * Key constraints:
 *   - Patch requires expectedVersion for optimistic concurrency
 *   - Cannot queue/render without script AND at least one scene (cross-entity, enforced server-side)
 *   - version is server-incremented on each patch
 *   - sceneCount is server-maintained (denormalized)
 */
import { z } from 'zod';
import {
  ProjectIdSchema,
  SeriesIdSchema,
  WorkspaceIdSchema,
  CharacterIdSchema,
  JobIdSchema,
} from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { titleSchema, voiceIdSchema, localeSchema } from '../primitives/strings.js';
import { voiceSpeedSchema } from '../primitives/money.js';
import { boundedArray } from '../primitives/records.js';
import { AspectRatioSchema } from '../enums/aspects.js';
import { ProjectStatusSchema } from '../enums/statuses.js';
import { StyleIdSchema } from '../enums/styles.js';
import {
  SCHEMA_VERSION_CURRENT,
  EPISODE_CHARACTERS_MAX,
  SCRIPT_MAX_CHARS,
} from '../limits.js';

// ---------------------------------------------------------------------------
// Voice settings sub-schema
// ---------------------------------------------------------------------------

export const VoiceSettingsSchema = z
  .object({
    voiceId: voiceIdSchema.describe('Provider voice ID.'),
    language: localeSchema.describe('BCP-47 language tag for TTS.'),
    speed: voiceSpeedSchema.describe('Playback speed (50–150 integer percent).'),
  })
  .describe('TTS voice settings for the episode.');

export type VoiceSettings = z.infer<typeof VoiceSettingsSchema>;

// ---------------------------------------------------------------------------
// Stored document
// ---------------------------------------------------------------------------

export const ProjectDocSchema = z
  .object({
    id: ProjectIdSchema.describe('Project (episode) identifier.'),
    workspaceId: WorkspaceIdSchema.describe('Owning workspace.'),
    seriesId: SeriesIdSchema.nullable().describe(
      'Parent series ID. Null for standalone episodes.'
    ),
    title: titleSchema.describe('Episode title. Client-writable.'),
    characterIds: boundedArray(CharacterIdSchema, EPISODE_CHARACTERS_MAX).describe(
      `Characters featured in this episode (max ${EPISODE_CHARACTERS_MAX}).`
    ),
    script: z
      .string()
      .max(SCRIPT_MAX_CHARS)
      .describe(`Full episode script. Max ${SCRIPT_MAX_CHARS} chars. Client-writable. PII.`),
    aspect: AspectRatioSchema.describe('Output video aspect ratio. Client-writable.'),
    voiceSettings: VoiceSettingsSchema.describe('TTS settings. Client-writable.'),
    styleId: StyleIdSchema.describe('Visual style. Client-writable.'),
    status: ProjectStatusSchema.describe('Episode lifecycle status. Server-managed.'),
    version: z
      .number()
      .int()
      .min(1)
      .describe('Optimistic concurrency version. Server-incremented on each patch.'),
    latestJobId: JobIdSchema.nullable().describe(
      'ID of the most recent render job. Server-set.'
    ),
    sceneCount: z.number().int().min(0).describe('Denormalized scene count. Server-maintained.'),
    createdAt: TimestampSchema.describe('Creation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe('Project (episode) document (Firestore: projects/{projectId}).');

export type ProjectDoc = z.infer<typeof ProjectDocSchema>;

// ---------------------------------------------------------------------------
// Create input
// ---------------------------------------------------------------------------

export const ProjectCreateInputSchema = ProjectDocSchema.omit({
  id: true,
  workspaceId: true,
  status: true,
  version: true,
  latestJobId: true,
  sceneCount: true,
  createdAt: true,
  updatedAt: true,
  schemaVersion: true,
})
  .strict()
  .describe('Client input for creating a new project/episode.');

export type ProjectCreateInput = z.infer<typeof ProjectCreateInputSchema>;

// ---------------------------------------------------------------------------
// Update input — with optimistic concurrency
// ---------------------------------------------------------------------------

export const ProjectUpdateInputSchema = z
  .object({
    expectedVersion: z
      .number()
      .int()
      .positive()
      .describe(
        'Must match current document version. Prevents lost-update race conditions.'
      ),
    title: titleSchema.optional(),
    seriesId: SeriesIdSchema.nullable().optional(),
    characterIds: boundedArray(CharacterIdSchema, EPISODE_CHARACTERS_MAX).optional(),
    script: z.string().max(SCRIPT_MAX_CHARS).optional(),
    aspect: AspectRatioSchema.optional(),
    voiceSettings: VoiceSettingsSchema.optional(),
    styleId: StyleIdSchema.optional(),
  })
  .strict()
  .refine(
    (obj) => {
      const { expectedVersion: _, ...rest } = obj;
      return Object.values(rest).some((v) => v !== undefined);
    },
    'update.empty_patch'
  )
  .describe(
    'Client project patch. Requires expectedVersion for optimistic concurrency. At least one content field required.'
  );

export type ProjectUpdateInput = z.infer<typeof ProjectUpdateInputSchema>;

// ---------------------------------------------------------------------------
// Public shape
// ---------------------------------------------------------------------------

export const ProjectPublicSchema = ProjectDocSchema.omit({
  schemaVersion: true,
}).describe('Client-safe project shape.');

export type ProjectPublic = z.infer<typeof ProjectPublicSchema>;

// ---------------------------------------------------------------------------
// Server-only fields
// ---------------------------------------------------------------------------

export const PROJECT_SERVER_ONLY_FIELDS = [
  'id',
  'workspaceId',
  'status',
  'version',
  'latestJobId',
  'sceneCount',
  'createdAt',
  'updatedAt',
  'schemaVersion',
] as const;

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

export const PROJECT_PII_FIELDS = ['script'] as const;
