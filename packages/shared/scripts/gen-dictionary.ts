#!/usr/bin/env tsx
/**
 * scripts/gen-dictionary.ts
 *
 * Generates a machine-readable field dictionary for every entity in
 * @sameface/shared by walking the Zod schema graph.
 *
 * Output: packages/shared/dist-scripts/field-dictionary.json
 *
 * Fields (per entry):
 *   - entity:     entity name
 *   - field:      dot-path
 *   - zodType:    typeName from Zod internal
 *   - required:   whether the field is required (not Optional/Nullable)
 *   - description: .describe() string (or empty)
 *   - serverOnly: true if field appears in SERVER_ONLY_FIELDS
 *   - pii:        true if field appears in PII_FIELDS
 *   - clientWritable: true if field appears in CLIENT_WRITABLE_FIELDS
 *
 * CI usage:
 *   npx tsx scripts/gen-dictionary.ts --check
 *
 * --check exits non-zero if any string field has no .describe() text.
 * This enforces that every field is documented.
 */

import { z } from 'zod';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Import schemas
import { UserDocSchema } from '../src/entities/user.js';
import { WorkspaceDocSchema } from '../src/entities/workspace.js';
import { MemberDocSchema } from '../src/entities/member.js';
import { CharacterDocSchema, CharacterProfileVersionDocSchema } from '../src/entities/character.js';
import { SeriesDocSchema } from '../src/entities/series.js';
import { ProjectDocSchema } from '../src/entities/project.js';
import { SceneDocSchema } from '../src/entities/scene.js';
import { AssetDocSchema } from '../src/entities/asset.js';
import { JobDocSchema } from '../src/entities/job.js';
import { LedgerEntryDocSchema } from '../src/entities/ledger.js';
import { AuditLogDocSchema } from '../src/entities/audit.js';
import { SERVER_ONLY_FIELDS } from '../src/meta/server-only-fields.js';
import { PII_FIELDS } from '../src/meta/pii.js';
import { CLIENT_WRITABLE_FIELDS } from '../src/meta/client-writable-fields.js';

// ---------------------------------------------------------------------------
// Schema walker
// ---------------------------------------------------------------------------

interface FieldEntry {
  entity: string;
  field: string;
  zodType: string;
  required: boolean;
  description: string;
  serverOnly: boolean;
  pii: boolean;
  clientWritable: boolean;
}

function walkSchema(
  schema: any,
  entity: string,
  prefix = ''
): FieldEntry[] {
  const entries: FieldEntry[] = [];
  if (!schema) return entries;

  const def = schema._def ?? schema._zod?.def;
  // Unwrap optional / nullable / default / branded / effects
  if (def?.innerType) {
    return walkSchema(def.innerType, entity, prefix);
  }
  if (def?.schema) {
    return walkSchema(def.schema, entity, prefix);
  }
  if (def?.type && typeof def.type === 'object') {
    return walkSchema(def.type, entity, prefix);
  }
  if (typeof schema.unwrap === 'function') {
    try {
      const unwrapped = schema.unwrap();
      if (unwrapped && unwrapped !== schema) {
        return walkSchema(unwrapped, entity, prefix);
      }
    } catch {
      // not unwrapable
    }
  }

  // Object: recurse into shape
  const shape =
    typeof schema?.shape === 'function'
      ? schema.shape()
      : schema?.shape ?? (typeof def?.shape === 'function' ? def.shape() : def?.shape);

  if (shape && typeof shape === 'object') {
    for (const [key, fieldSchema] of Object.entries(shape as Record<string, any>)) {
      const path = prefix ? `${prefix}.${key}` : key;
      const fieldDef = (fieldSchema as any)?._def ?? (fieldSchema as any)?._zod?.def;
      const fieldTypeName =
        fieldDef?.typeName ?? fieldDef?.type ?? (fieldSchema as any)?.constructor?.name ?? 'unknown';
      const isOptional =
        fieldTypeName.includes('Optional') || (fieldSchema as any)?.isOptional?.() === true;
      const isNullable =
        fieldTypeName.includes('Nullable') || (fieldSchema as any)?.isNullable?.() === true;
      const description: string = (fieldSchema as any)?.description ?? '';

      const serverOnly =
        (SERVER_ONLY_FIELDS as Record<string, readonly string[]>)[entity]?.includes(key) ?? false;
      const pii = (PII_FIELDS as Record<string, readonly string[]>)[entity]?.includes(key) ?? false;
      const clientWritable =
        (CLIENT_WRITABLE_FIELDS as Record<string, readonly string[]>)[entity]?.includes(key) ?? false;

      entries.push({
        entity,
        field: path,
        zodType: fieldTypeName,
        required: !isOptional && !isNullable,
        description,
        serverOnly,
        pii,
        clientWritable,
      });

      // Recurse into nested objects
      entries.push(...walkSchema(fieldSchema, entity, path));
    }
  }

  return entries;
}

// ---------------------------------------------------------------------------
// Entity map
// ---------------------------------------------------------------------------

const ENTITIES: Record<string, z.ZodTypeAny> = {
  user: UserDocSchema,
  workspace: WorkspaceDocSchema,
  member: MemberDocSchema,
  character: CharacterDocSchema,
  characterProfileVersion: CharacterProfileVersionDocSchema,
  series: SeriesDocSchema,
  project: ProjectDocSchema,
  scene: SceneDocSchema,
  asset: AssetDocSchema,
  job: JobDocSchema,
  ledger: LedgerEntryDocSchema,
  audit: AuditLogDocSchema,
};

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const __dirname = dirname(fileURLToPath(import.meta.url));
const checkMode = process.argv.includes('--check');

const allEntries: FieldEntry[] = [];
for (const [entity, schema] of Object.entries(ENTITIES)) {
  allEntries.push(...walkSchema(schema, entity));
}

if (checkMode) {
  const missing = allEntries.filter((e) => !e.description);
  if (missing.length > 0) {
    console.error('❌ Missing .describe() on the following fields:');
    for (const f of missing) {
      console.error(`   ${f.entity}.${f.field}`);
    }
    process.exit(1);
  }
  console.log(`✅ All ${allEntries.length} fields have descriptions.`);
  process.exit(0);
}

// Write output
const outDir = join(__dirname, '../dist-scripts');
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, 'field-dictionary.json');
writeFileSync(outPath, JSON.stringify(allEntries, null, 2), 'utf8');
console.log(`✅ Wrote ${allEntries.length} field entries to ${outPath}`);
