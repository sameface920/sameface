/**
 * Schema versioning and migration mechanism.
 *
 * Policy:
 *   1. Additive first — add fields before removing
 *   2. Expand-then-contract — write to both old and new fields during transition
 *   3. Never rename or reuse a field name
 *   4. Deprecate for at least one release before removing
 *   5. schemaVersion is a positive integer, incremented by migrations
 *
 * parseDoc(entity, raw):
 *   - Validates against CURRENT schema
 *   - If schemaVersion is older, runs registered migrations, then validates
 *   - If schemaVersion is NEWER than supported, returns UnsupportedVersionResult
 *   - Never throws for schema-version mismatches (throws only for validation errors)
 *
 * Adding a migration:
 *   1. Bump CURRENT_VERSION for the entity
 *   2. Register a migration function in MIGRATIONS[entity][fromVersion → fromVersion+1]
 *   3. Add a test in tests/migrations/ using the harness below
 */
import { z } from 'zod';
import { SCHEMA_VERSION_CURRENT } from '../limits.js';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type MigrationFn = (raw: Record<string, unknown>) => Record<string, unknown>;

export interface MigrationRegistry {
  [entityName: string]: {
    [fromVersion: number]: MigrationFn;
  };
}

export interface ParseDocSuccess<T> {
  success: true;
  data: T;
  migratedFromVersion?: number | undefined;
}

export interface ParseDocUnsupportedVersion {
  success: false;
  reason: 'unsupported_version';
  foundVersion: number;
  maxSupportedVersion: number;
}

export interface ParseDocValidationError {
  success: false;
  reason: 'validation_error';
  error: z.ZodError;
}

export type ParseDocResult<T> =
  | ParseDocSuccess<T>
  | ParseDocUnsupportedVersion
  | ParseDocValidationError;

// ---------------------------------------------------------------------------
// Migration registry (empty — add migrations here as needed)
// ---------------------------------------------------------------------------

/**
 * Example migration (not shipped, only shown in tests):
 *
 * MIGRATIONS['user'][1] = (raw) => ({
 *   ...raw,
 *   // v1 → v2: renamed `lang` to `locale`
 *   locale: raw['lang'] ?? 'en',
 *   lang: undefined,
 *   schemaVersion: 2,
 * });
 */
export const MIGRATIONS: MigrationRegistry = {
  // No migrations yet — first release
};

// ---------------------------------------------------------------------------
// parseDoc — the versioned parse function
// ---------------------------------------------------------------------------

/**
 * Validates and optionally migrates a raw Firestore document.
 *
 * @param entityName The entity name (must match MIGRATIONS keys if any).
 * @param schema The CURRENT Zod schema for this entity.
 * @param raw The raw document from Firestore (unknown shape).
 */
export function parseDoc<T>(
  entityName: string,
  schema: z.ZodType<T>,
  raw: unknown
): ParseDocResult<T> {
  // Extract schemaVersion without validating the whole document
  const rawObj = raw as Record<string, unknown>;
  const foundVersion =
    typeof rawObj['schemaVersion'] === 'number' ? rawObj['schemaVersion'] : 1;

  // If the version is newer than we support, refuse gracefully
  if (foundVersion > SCHEMA_VERSION_CURRENT) {
    return {
      success: false,
      reason: 'unsupported_version',
      foundVersion,
      maxSupportedVersion: SCHEMA_VERSION_CURRENT,
    };
  }

  // Run migrations if needed
  let migratedFrom: number | undefined;
  let current: Record<string, unknown> = rawObj;

  if (foundVersion < SCHEMA_VERSION_CURRENT) {
    const entityMigrations = MIGRATIONS[entityName];
    if (entityMigrations !== undefined) {
      let v = foundVersion;
      while (v < SCHEMA_VERSION_CURRENT) {
        const migFn = entityMigrations[v];
        if (migFn === undefined) break; // no migration registered — stop
        current = migFn(current);
        migratedFrom = migratedFrom ?? foundVersion;
        v++;
      }
    }
  }

  // Validate with the current schema
  const result = schema.safeParse(current);
  if (!result.success) {
    return { success: false, reason: 'validation_error', error: result.error };
  }

  return {
    success: true,
    data: result.data,
    migratedFromVersion: migratedFrom,
  };
}

// ---------------------------------------------------------------------------
// Migration test harness
// ---------------------------------------------------------------------------

/**
 * Test helper: apply all registered migrations for an entity from startVersion
 * to the current version and return the result.
 */
export function runMigrations(
  entityName: string,
  raw: Record<string, unknown>,
  startVersion: number
): Record<string, unknown> {
  const entityMigrations = MIGRATIONS[entityName];
  if (entityMigrations === undefined) return raw;

  let current = { ...raw };
  let v = startVersion;
  while (v < SCHEMA_VERSION_CURRENT) {
    const migFn = entityMigrations[v];
    if (migFn === undefined) break;
    current = migFn(current);
    v++;
  }
  return current;
}
