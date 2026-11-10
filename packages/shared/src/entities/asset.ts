/**
 * Asset entity — Firestore path: assets/{assetId}
 *
 * storageKey is server-generated and must pass path-traversal checks.
 * mime is validated against the per-type allowlist.
 * bytes are validated against FILE_MAX_BYTES per type.
 */
import { z } from 'zod';
import { AssetIdSchema, WorkspaceIdSchema, UserIdSchema } from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { sha256Schema, storageKeySchema } from '../primitives/strings.js';
import { AssetTypeSchema, AssetSourceSchema, ModerationStatusSchema } from '../enums/statuses.js';
import { SCHEMA_VERSION_CURRENT, FILE_MAX_BYTES, ASSET_MIME_ALLOWLIST } from '../limits.js';

// ---------------------------------------------------------------------------
// Stored document
// ---------------------------------------------------------------------------

export const AssetDocSchema = z
  .object({
    id: AssetIdSchema.describe('Asset identifier.'),
    workspaceId: WorkspaceIdSchema.describe('Owning workspace.'),
    type: AssetTypeSchema.describe('Asset type (determines size limit and MIME allowlist).'),
    mime: z.string().max(128).describe('MIME type. Validated against per-type allowlist. Server-set.'),
    bytes: z.number().int().positive().describe('File size in bytes. Server-set.'),
    sha256: sha256Schema.describe('SHA-256 hex digest of the raw file. Server-computed.'),
    storageKey: storageKeySchema.describe(
      'Server-generated storage object path. Never user-supplied.'
    ),
    createdBy: UserIdSchema.describe('UID of the uploading user. Server-set.'),
    source: AssetSourceSchema.describe('Whether the asset was uploaded or generated.'),
    moderation: z
      .object({
        status: ModerationStatusSchema,
        reason: z.string().max(500).optional(),
      })
      .describe('Moderation state. Server-set.'),
    expiresAt: TimestampSchema.nullable().describe(
      'Expiry time for temporary assets (keyframes, drafts). Server-set.'
    ),
    createdAt: TimestampSchema.describe('Upload/generation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .superRefine((a: any, ctx) => {
    const max = FILE_MAX_BYTES[a.type as keyof typeof FILE_MAX_BYTES];
    if (max !== undefined && a.bytes > max) {
      ctx.addIssue({
        code: 'custom',
        message: `asset.bytes.exceeds_limit (type=${a.type})`,
        path: ['bytes'],
      });
    }
    const allowed = ASSET_MIME_ALLOWLIST[a.type as keyof typeof ASSET_MIME_ALLOWLIST];
    if (allowed !== undefined && !(allowed as readonly string[]).includes(a.mime)) {
      ctx.addIssue({
        code: 'custom',
        message: `asset.mime.not_allowed (type=${a.type})`,
        path: ['mime'],
      });
    }
  })
  .describe('Asset document (Firestore: assets/{assetId}).');

export type AssetDoc = z.infer<typeof AssetDocSchema>;

// ---------------------------------------------------------------------------
// Upload initiation input (client → server before the actual upload)
// ---------------------------------------------------------------------------

export const AssetUploadRequestSchema = z
  .object({
    type: AssetTypeSchema,
    mime: z.string().max(128),
    bytes: z.number().int().positive(),
    sha256: sha256Schema.describe('Client-computed SHA-256 for server verification.'),
  })
  .strict()
  .superRefine((r: any, ctx) => {
    const max = FILE_MAX_BYTES[r.type as keyof typeof FILE_MAX_BYTES];
    if (max !== undefined && r.bytes > max) {
      ctx.addIssue({
        code: 'custom',
        message: `asset.bytes.exceeds_limit (type=${r.type})`,
        path: ['bytes'],
      });
    }
    const allowed = ASSET_MIME_ALLOWLIST[r.type as keyof typeof ASSET_MIME_ALLOWLIST];
    if (allowed !== undefined && !(allowed as readonly string[]).includes(r.mime)) {
      ctx.addIssue({
        code: 'custom',
        message: `asset.mime.not_allowed (type=${r.type})`,
        path: ['mime'],
      });
    }
  })
  .describe('Client upload initiation request. Server responds with a signed URL.');

export type AssetUploadRequest = z.infer<typeof AssetUploadRequestSchema>;

// ---------------------------------------------------------------------------
// Server-only fields (entire document is effectively server-side only)
// ---------------------------------------------------------------------------

export const ASSET_SERVER_ONLY_FIELDS = [
  'id',
  'workspaceId',
  'sha256',
  'storageKey',
  'createdBy',
  'moderation',
  'expiresAt',
  'createdAt',
  'updatedAt',
  'schemaVersion',
] as const;

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

/** Reference images are considered likeness data. */
export const ASSET_PII_FIELDS = ['storageKey'] as const;
