/**
 * Character entity — Firestore path: characters/{charId}
 * Character Profile Version — IMMUTABLE: characters/{charId}/profileVersions/{n}
 *
 * Profile versions are NEVER updated or deleted. Create only.
 * contentHash is sha256(canonical(structuredDescription)) for dedup.
 */
import { z } from 'zod';
import {
  CharacterIdSchema,
  WorkspaceIdSchema,
  AssetIdSchema,
  UserIdSchema,
} from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { nameSchema, shortTextSchema, sha256Schema } from '../primitives/strings.js';
import { hexColorSchema } from '../primitives/strings.js';
import { consistencyThresholdSchema } from '../primitives/money.js';
import { boundedArray } from '../primitives/records.js';
import { CharacterStatusSchema } from '../enums/statuses.js';
import { StyleIdSchema } from '../enums/styles.js';
import {
  SCHEMA_VERSION_CURRENT,
  REFERENCE_ASSETS_MAX,
  PROFILE_COLORS_MAX,
  NEGATIVE_CONSTRAINTS_MAX,
  NEGATIVE_CONSTRAINT_MAX,
  STRUCTURED_DESC_FIELD_MAX,
  CHARACTER_DESC_MAX,
} from '../limits.js';

// ---------------------------------------------------------------------------
// Structured description (inside a profile version)
// ---------------------------------------------------------------------------

export const StructuredDescriptionSchema = z
  .object({
    face: z
      .string()
      .max(STRUCTURED_DESC_FIELD_MAX)
      .describe('Face and head description.'),
    body: z
      .string()
      .max(STRUCTURED_DESC_FIELD_MAX)
      .describe('Body type and proportions.'),
    outfit: z
      .string()
      .max(STRUCTURED_DESC_FIELD_MAX)
      .describe('Clothing and accessories.'),
    colors: boundedArray(hexColorSchema, PROFILE_COLORS_MAX).describe(
      `Dominant colour palette (hex, max ${PROFILE_COLORS_MAX}).`
    ),
    accessories: boundedArray(shortTextSchema, 20).describe(
      'List of notable accessories (max 20).'
    ),
  })
  .describe('Structured character description used for consistent generation.');

export type StructuredDescription = z.infer<typeof StructuredDescriptionSchema>;

// ---------------------------------------------------------------------------
// Profile Version — IMMUTABLE (no update schema)
// ---------------------------------------------------------------------------

export const CharacterProfileVersionDocSchema = z
  .object({
    version: z.number().int().positive().describe('Monotonically increasing version number.'),
    referenceAssetIds: boundedArray(AssetIdSchema, REFERENCE_ASSETS_MAX).describe(
      `Reference image asset IDs (max ${REFERENCE_ASSETS_MAX}).`
    ),
    structuredDescription: StructuredDescriptionSchema,
    styleId: StyleIdSchema.describe('Visual style applied to this version.'),
    seed: z
      .number()
      .int()
      .min(0)
      .max(2 ** 31 - 1)
      .describe('Generation seed for reproducibility.'),
    negativeConstraints: boundedArray(
      z.string().max(NEGATIVE_CONSTRAINT_MAX),
      NEGATIVE_CONSTRAINTS_MAX
    ).describe(`Negative prompt constraints (max ${NEGATIVE_CONSTRAINTS_MAX}).`),
    consistencyThreshold: consistencyThresholdSchema,
    createdBy: UserIdSchema.describe('UID of user who created this version.'),
    createdAt: TimestampSchema.describe('Creation time (immutable). Server-set.'),
    contentHash: sha256Schema.describe(
      'SHA-256 of canonical(structuredDescription). Used for dedup.'
    ),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe(
    'Immutable character profile version (Firestore: characters/{charId}/profileVersions/{n}).'
  );

export type CharacterProfileVersionDoc = z.infer<typeof CharacterProfileVersionDocSchema>;

// ---------------------------------------------------------------------------
// Profile version create input (create-only — no update schema)
// ---------------------------------------------------------------------------

export const CharacterProfileVersionCreateInputSchema =
  CharacterProfileVersionDocSchema.omit({
    version: true, // server-assigned
    createdBy: true, // server-set from auth
    createdAt: true,
    contentHash: true, // server-computed
    schemaVersion: true,
  })
    .strict()
    .describe('Input for creating a new immutable profile version.');

export type CharacterProfileVersionCreateInput = z.infer<
  typeof CharacterProfileVersionCreateInputSchema
>;

// ---------------------------------------------------------------------------
// canonicalize() — pure, deterministic
// ---------------------------------------------------------------------------

/**
 * Returns a canonical JSON string of a StructuredDescription with stable
 * key ordering, so the server and tests always compute the same SHA-256 hash.
 *
 * Sorts object keys alphabetically at every level.
 * Sorts arrays of primitives alphabetically (colors, accessories).
 */
export function canonicalizeStructuredDescription(
  desc: StructuredDescription
): string {
  const stable = {
    accessories: [...desc.accessories].sort(),
    body: desc.body,
    colors: [...desc.colors].sort(),
    face: desc.face,
    outfit: desc.outfit,
  };
  return JSON.stringify(stable);
}

// ---------------------------------------------------------------------------
// Character document
// ---------------------------------------------------------------------------

export const CharacterDocSchema = z
  .object({
    id: CharacterIdSchema.describe('Character identifier.'),
    workspaceId: WorkspaceIdSchema.describe('Owning workspace.'),
    name: nameSchema.describe('Character display name. Client-writable.'),
    description: z
      .string()
      .max(CHARACTER_DESC_MAX)
      .describe(`Free-text character description. Max ${CHARACTER_DESC_MAX} chars. Client-writable.`),
    status: CharacterStatusSchema.describe('Character lifecycle status.'),
    styleId: StyleIdSchema.describe('Active visual style.'),
    activeProfileVersion: z
      .number()
      .int()
      .positive()
      .nullable()
      .describe('Version number of the active profile version. Null while generating.'),
    thumbnailAssetId: AssetIdSchema.nullable().describe(
      'Asset ID of the latest thumbnail. Nullable until generated.'
    ),
    archivedAt: TimestampSchema.optional().describe(
      'When the character was archived. Server-set.'
    ),
    createdAt: TimestampSchema.describe('Creation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe('Character document (Firestore: characters/{charId}).');

export type CharacterDoc = z.infer<typeof CharacterDocSchema>;

// ---------------------------------------------------------------------------
// Create input
// ---------------------------------------------------------------------------

export const CharacterCreateInputSchema = CharacterDocSchema.omit({
  id: true,
  workspaceId: true, // server-set from route param
  status: true,
  activeProfileVersion: true,
  thumbnailAssetId: true,
  archivedAt: true,
  createdAt: true,
  updatedAt: true,
  schemaVersion: true,
})
  .strict()
  .describe('Client input for creating a new character.');

export type CharacterCreateInput = z.infer<typeof CharacterCreateInputSchema>;

// ---------------------------------------------------------------------------
// Update input
// ---------------------------------------------------------------------------

export const CharacterUpdateInputSchema = z
  .object({
    name: nameSchema.optional(),
    description: z.string().max(CHARACTER_DESC_MAX).optional(),
    styleId: StyleIdSchema.optional(),
  })
  .strict()
  .refine(
    (obj) => Object.values(obj).some((v) => v !== undefined),
    'update.empty_patch'
  )
  .describe('Client patch for a character. At least one field required.');

export type CharacterUpdateInput = z.infer<typeof CharacterUpdateInputSchema>;

// ---------------------------------------------------------------------------
// Server-only fields
// ---------------------------------------------------------------------------

export const CHARACTER_SERVER_ONLY_FIELDS = [
  'id',
  'workspaceId',
  'status',
  'activeProfileVersion',
  'thumbnailAssetId',
  'archivedAt',
  'createdAt',
  'updatedAt',
  'schemaVersion',
] as const;

export const CHARACTER_VERSION_SERVER_ONLY_FIELDS = [
  'version',
  'createdBy',
  'createdAt',
  'contentHash',
  'schemaVersion',
] as const;

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

/** Reference images are considered PII (person's likeness). */
export const CHARACTER_PII_FIELDS = [
  'profileVersions.*.referenceAssetIds',
  'structuredDescription.face',
] as const;
