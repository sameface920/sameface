/**
 * @sameface/shared — public barrel
 *
 * Named exports only. No default exports. No top-level side effects.
 * Tree-shakeable: consumers import what they need via subpath or this barrel.
 *
 * Subpath imports (preferred for bundle size):
 *   import { UserDocSchema } from '@sameface/shared/entities';
 *   import { can } from '@sameface/shared/domain';
 *   import { formatZodError } from '@sameface/shared/errors';
 *   import { creditsSchema } from '@sameface/shared/primitives';
 *   import { ROLES } from '@sameface/shared/enums';
 *   import { SCRIPT_MAX_CHARS } from '@sameface/shared/limits';
 */

// --- Enums ---
export * from './enums/index.js';

// --- Limits ---
export * from './limits.js';

// --- Primitives ---
export * from './primitives/index.js';

// --- Errors ---
export * from './errors/index.js';

// --- Entities ---
export * from './entities/index.js';

// --- Domain ---
export * from './domain/index.js';

// --- Meta ---
export * from './meta/index.js';

// --- Migrations ---
export {
  MIGRATIONS,
  parseDoc,
  runMigrations,
} from './migrations/index.js';
export type {
  MigrationFn,
  MigrationRegistry,
  ParseDocSuccess,
  ParseDocUnsupportedVersion,
  ParseDocValidationError,
  ParseDocResult,
} from './migrations/index.js';
