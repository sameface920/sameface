/**
 * Series entity — Firestore path: series/{seriesId}
 */
import { z } from 'zod';
import {
  SeriesIdSchema,
  WorkspaceIdSchema,
  CharacterIdSchema,
} from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { titleSchema } from '../primitives/strings.js';
import { StyleIdSchema } from '../enums/styles.js';
import { boundedArray } from '../primitives/records.js';
import { SCHEMA_VERSION_CURRENT, EPISODE_CHARACTERS_MAX } from '../limits.js';

// ---------------------------------------------------------------------------
// Stored document
// ---------------------------------------------------------------------------

export const SeriesDocSchema = z
  .object({
    id: SeriesIdSchema.describe('Series identifier.'),
    workspaceId: WorkspaceIdSchema.describe('Owning workspace.'),
    title: titleSchema.describe('Series title. Client-writable.'),
    characterIds: boundedArray(CharacterIdSchema, EPISODE_CHARACTERS_MAX * 4).describe(
      'Character IDs associated with this series.'
    ),
    styleId: StyleIdSchema.describe('Default style for new episodes. Client-writable.'),
    episodeCount: z
      .number()
      .int()
      .min(0)
      .describe('Denormalized project count. Server-maintained.'),
    createdAt: TimestampSchema.describe('Creation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe('Series document (Firestore: series/{seriesId}).');

export type SeriesDoc = z.infer<typeof SeriesDocSchema>;

// ---------------------------------------------------------------------------
// Create input
// ---------------------------------------------------------------------------

export const SeriesCreateInputSchema = SeriesDocSchema.omit({
  id: true,
  workspaceId: true,
  episodeCount: true,
  createdAt: true,
  updatedAt: true,
  schemaVersion: true,
})
  .strict()
  .describe('Client input for creating a series.');

export type SeriesCreateInput = z.infer<typeof SeriesCreateInputSchema>;

// ---------------------------------------------------------------------------
// Update input
// ---------------------------------------------------------------------------

export const SeriesUpdateInputSchema = z
  .object({
    title: titleSchema.optional(),
    characterIds: boundedArray(CharacterIdSchema, EPISODE_CHARACTERS_MAX * 4).optional(),
    styleId: StyleIdSchema.optional(),
  })
  .strict()
  .refine(
    (obj) => Object.values(obj).some((v) => v !== undefined),
    'update.empty_patch'
  )
  .describe('Client patch for a series.');

export type SeriesUpdateInput = z.infer<typeof SeriesUpdateInputSchema>;

export const SERIES_SERVER_ONLY_FIELDS = [
  'id',
  'workspaceId',
  'episodeCount',
  'createdAt',
  'updatedAt',
  'schemaVersion',
] as const;
