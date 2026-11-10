/**
 * Branded ID primitives.
 *
 * All IDs share the same wire format: /^[A-Za-z0-9_-]{8,64}$/
 * Compatible with Firestore auto-IDs (20-char alphanumeric) and URL-safe custom IDs.
 *
 * Branding ensures UserId and WorkspaceId are incompatible at compile time
 * even though they are both `string` at runtime.
 */
import { z } from 'zod';

const ID_REGEX = /^[A-Za-z0-9_-]{8,64}$/;

const baseIdSchema = z.string().regex(ID_REGEX, {
  message: 'id.invalid_format',
});

// ---------------------------------------------------------------------------
// Branded schema factory (private)
// ---------------------------------------------------------------------------

function brandedId<B extends string>(_brand: B) {
  return baseIdSchema.brand<B>();
}

// ---------------------------------------------------------------------------
// Exported ID schemas and types
// ---------------------------------------------------------------------------

export const UserIdSchema = brandedId('UserId').describe(
  'Unique user identifier (Firebase UID or Firestore auto-ID).'
);
export type UserId = z.infer<typeof UserIdSchema>;

export const WorkspaceIdSchema = brandedId('WorkspaceId').describe(
  'Unique workspace identifier.'
);
export type WorkspaceId = z.infer<typeof WorkspaceIdSchema>;

export const CharacterIdSchema = brandedId('CharacterId').describe(
  'Unique character identifier.'
);
export type CharacterId = z.infer<typeof CharacterIdSchema>;

export const SeriesIdSchema = brandedId('SeriesId').describe(
  'Unique series identifier.'
);
export type SeriesId = z.infer<typeof SeriesIdSchema>;

export const ProjectIdSchema = brandedId('ProjectId').describe(
  'Unique project (episode) identifier.'
);
export type ProjectId = z.infer<typeof ProjectIdSchema>;

export const SceneIdSchema = brandedId('SceneId').describe(
  'Unique scene identifier.'
);
export type SceneId = z.infer<typeof SceneIdSchema>;

export const JobIdSchema = brandedId('JobId').describe(
  'Unique job identifier.'
);
export type JobId = z.infer<typeof JobIdSchema>;

export const AssetIdSchema = brandedId('AssetId').describe(
  'Unique asset identifier.'
);
export type AssetId = z.infer<typeof AssetIdSchema>;

export const LedgerIdSchema = brandedId('LedgerId').describe(
  'Unique credit ledger entry identifier.'
);
export type LedgerId = z.infer<typeof LedgerIdSchema>;

export const AuditIdSchema = brandedId('AuditId').describe(
  'Unique audit log entry identifier.'
);
export type AuditId = z.infer<typeof AuditIdSchema>;

export const QuoteIdSchema = brandedId('QuoteId').describe(
  'Unique credit quote identifier.'
);
export type QuoteId = z.infer<typeof QuoteIdSchema>;

// ---------------------------------------------------------------------------
// Assertion helpers (validate + narrow at runtime)
// ---------------------------------------------------------------------------

/** Validates and narrows `value` to UserId. Throws ZodError on failure. */
export function assertUserId(value: string): UserId {
  return UserIdSchema.parse(value);
}

/** Validates and narrows `value` to WorkspaceId. Throws ZodError on failure. */
export function assertWorkspaceId(value: string): WorkspaceId {
  return WorkspaceIdSchema.parse(value);
}

/** Validates and narrows `value` to CharacterId. Throws ZodError on failure. */
export function assertCharacterId(value: string): CharacterId {
  return CharacterIdSchema.parse(value);
}

/** Validates and narrows `value` to ProjectId. Throws ZodError on failure. */
export function assertProjectId(value: string): ProjectId {
  return ProjectIdSchema.parse(value);
}

/** Validates and narrows `value` to JobId. Throws ZodError on failure. */
export function assertJobId(value: string): JobId {
  return JobIdSchema.parse(value);
}

/** Validates and narrows `value` to AssetId. Throws ZodError on failure. */
export function assertAssetId(value: string): AssetId {
  return AssetIdSchema.parse(value);
}

/** Returns true if the raw string matches the shared ID format. */
export function isValidIdFormat(value: string): boolean {
  return ID_REGEX.test(value);
}

/** The raw regex for embedding in other validators or Firestore rules. */
export const ID_FORMAT_REGEX = ID_REGEX;
