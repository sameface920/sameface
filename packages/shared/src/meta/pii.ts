/**
 * PII fields registry.
 *
 * Maps each entity to the field paths that contain Personally Identifiable Information.
 * Used by:
 *   - Structured logger scrubber (redact before logging)
 *   - Audit log redaction (before/after diffs)
 *   - Data export flow (flag for consent)
 *   - Account deletion flow (which fields to wipe)
 *
 * CI enforces: every string field added to an entity must be classified
 * (see scripts/gen-dictionary.ts — it fails if a field has no .describe() with pii:true|false).
 */
import { USER_PII_FIELDS } from '../entities/user.js';
import { WORKSPACE_PII_FIELDS } from '../entities/workspace.js';
import { MEMBER_PII_FIELDS } from '../entities/member.js';
import { CHARACTER_PII_FIELDS } from '../entities/character.js';
import { PROJECT_PII_FIELDS } from '../entities/project.js';
import { SCENE_PII_FIELDS } from '../entities/scene.js';
import { ASSET_PII_FIELDS } from '../entities/asset.js';
import { LEDGER_PII_FIELDS } from '../entities/ledger.js';
import { AUDIT_PII_FIELDS } from '../entities/audit.js';

export const PII_FIELDS = {
  user: USER_PII_FIELDS,
  workspace: WORKSPACE_PII_FIELDS,
  member: MEMBER_PII_FIELDS,
  character: CHARACTER_PII_FIELDS,
  project: PROJECT_PII_FIELDS,
  scene: SCENE_PII_FIELDS,
  asset: ASSET_PII_FIELDS,
  ledger: LEDGER_PII_FIELDS,
  audit: AUDIT_PII_FIELDS,
} as const;

export type PiiEntityName = keyof typeof PII_FIELDS;

export function isPiiField(entity: PiiEntityName, fieldPath: string): boolean {
  return (PII_FIELDS[entity] as readonly string[]).includes(fieldPath);
}

// ---------------------------------------------------------------------------
// redactPii — pure function used by logger, audit, and export flows
// ---------------------------------------------------------------------------

const REDACTED_PLACEHOLDER = '[REDACTED]';

/**
 * Removes all PII field values from a plain object (deep clone + redact).
 * Does NOT modify the original object.
 *
 * Only handles top-level and one-level-deep dot-path fields.
 * For nested wildcard paths (e.g., "profileVersions.*.referenceAssetIds"),
 * the caller is responsible for deeper redaction.
 */
export function redactPii<T extends Record<string, unknown>>(
  entity: PiiEntityName,
  obj: T
): T {
  const clone = JSON.parse(JSON.stringify(obj)) as T;
  const fields = PII_FIELDS[entity] as readonly string[];

  for (const fieldPath of fields) {
    const parts = fieldPath.split('.');
    if (parts.length === 1) {
      const key = parts[0];
      if (key !== undefined && key in clone) {
        (clone as Record<string, unknown>)[key] = REDACTED_PLACEHOLDER;
      }
    } else {
      const parent = parts[0];
      const child = parts[1];
      if (
        parent !== undefined &&
        child !== undefined &&
        typeof clone[parent] === 'object' &&
        clone[parent] !== null
      ) {
        const parentObj = clone[parent] as Record<string, unknown>;
        if (child in parentObj) {
          parentObj[child] = REDACTED_PLACEHOLDER;
        }
      }
    }

    // Deeper nesting or wildcards: caller handles
  }

  return clone;
}
