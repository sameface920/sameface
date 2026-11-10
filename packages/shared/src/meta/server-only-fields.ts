/**
 * Server-only fields registry.
 *
 * Maps each entity name to the list of field paths that ONLY the server may write.
 * Generated from declarations in each entity file — cannot drift if entities are updated.
 *
 * Used by:
 *   - Firestore security rules tests (scripts/gen-rules-fields.ts generates JSON)
 *   - API authorization layer (validate no server-only field appears in write payloads)
 */
import { USER_SERVER_ONLY_FIELDS } from '../entities/user.js';
import { WORKSPACE_SERVER_ONLY_FIELDS } from '../entities/workspace.js';
import { MEMBER_SERVER_ONLY_FIELDS } from '../entities/member.js';
import {
  CHARACTER_SERVER_ONLY_FIELDS,
  CHARACTER_VERSION_SERVER_ONLY_FIELDS,
} from '../entities/character.js';
import { SERIES_SERVER_ONLY_FIELDS } from '../entities/series.js';
import { PROJECT_SERVER_ONLY_FIELDS } from '../entities/project.js';
import { SCENE_SERVER_ONLY_FIELDS } from '../entities/scene.js';
import { ASSET_SERVER_ONLY_FIELDS } from '../entities/asset.js';
import { JOB_SERVER_ONLY_FIELDS } from '../entities/job.js';
import { LEDGER_SERVER_ONLY_FIELDS } from '../entities/ledger.js';
import { AUDIT_SERVER_ONLY_FIELDS } from '../entities/audit.js';

export const SERVER_ONLY_FIELDS = {
  user: USER_SERVER_ONLY_FIELDS,
  workspace: WORKSPACE_SERVER_ONLY_FIELDS,
  member: MEMBER_SERVER_ONLY_FIELDS,
  character: CHARACTER_SERVER_ONLY_FIELDS,
  characterProfileVersion: CHARACTER_VERSION_SERVER_ONLY_FIELDS,
  series: SERIES_SERVER_ONLY_FIELDS,
  project: PROJECT_SERVER_ONLY_FIELDS,
  scene: SCENE_SERVER_ONLY_FIELDS,
  asset: ASSET_SERVER_ONLY_FIELDS,
  job: JOB_SERVER_ONLY_FIELDS,
  ledger: LEDGER_SERVER_ONLY_FIELDS,
  audit: AUDIT_SERVER_ONLY_FIELDS,
} as const;

export type EntityName = keyof typeof SERVER_ONLY_FIELDS;

export function isServerOnlyField(entity: EntityName, field: string): boolean {
  return (SERVER_ONLY_FIELDS[entity] as readonly string[]).includes(field);
}
