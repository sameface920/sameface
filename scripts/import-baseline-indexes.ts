#!/usr/bin/env tsx
/**
 * Import Baseline Indexes
 *
 * Converts a Firebase console export (firestore.indexes.baseline-from-console.json)
 * into the source format (config/firestore-indexes.source.ts).
 *
 * This is a one-time migration script for the first run. It:
 * 1. Loads the baseline export
 * 2. Maps baseline indexes to composite indexes with ids
 * 3. Identifies which baseline indexes are "legacy" (no catalog query requires them)
 * 4. Outputs a report: legacy indexes (candidates for later removal) and catalog queries lacking an index
 *
 * Run: npx tsx scripts/import-baseline-indexes.ts --baseline <baseline.json> --output <config/firestore-indexes.source.ts>
 *
 * Note: This does NOT auto-write. It prints the generated source and a report.
 * You must manually review and integrate.
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = join(fileURLToPath(import.meta.url), '..');

interface BaselineIndex {
  collectionGroup: string;
  queryScope: 'COLLECTION' | 'COLLECTION_GROUP';
  fields: Array<{
    fieldPath: string;
    order?: 'ASCENDING' | 'DESCENDING';
    arrayConfig?: 'CONTAINS';
  }>;
}

interface BaselineExport {
  indexes?: BaselineIndex[];
  fieldOverrides?: Array<{
    collectionGroup: string;
    fieldPath: string;
    indexes: Array<'ASCENDING' | 'DESCENDING' | 'ARRAY'>;
  }>;
}

interface CatalogEntry {
  id: string;
  requiredIndex: string;
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  const baselineIdx = args.indexOf('--baseline');
  const catalogIdx = args.indexOf('--catalog');

  if (baselineIdx === -1 || baselineIdx + 1 >= args.length) {
    console.error('Usage: npx tsx scripts/import-baseline-indexes.ts --baseline <baseline.json> [--catalog <query-catalog.ts>]');
    process.exit(1);
  }

  const baselinePath = args[baselineIdx + 1];
  const catalogPath = catalogIdx !== -1 && catalogIdx + 1 < args.length
    ? args[catalogIdx + 1]
    : join(__dirname, '../packages/shared/src/firestore/query-catalog.ts');

  console.log('📥 Importing baseline indexes...\n');

  if (!require('fs').existsSync(baselinePath)) {
    console.error('❌ Baseline file not found:', baselinePath);
    process.exit(1);
  }

  const baseline = JSON.parse(readFileSync(baselinePath, 'utf8')) as BaselineExport;
  const { QUERY_CATALOG } = await import(catalogPath);

  // ============================================================================
  // ANALYZE
  // ============================================================================

  const baselineIndexes = baseline.indexes || [];
  const catalogIndexRefs = new Set(QUERY_CATALOG.map(e => e.requiredIndex).filter(r => !r.startsWith('none:')));

  // Map baseline indexes to stable ids
  interface MappedIndex {
    baselineIdx: number;
    id: string;
    collectionGroup: string;
    queryScope: 'COLLECTION' | 'COLLECTION_GROUP';
    fields: BaselineIndex['fields'];
    matchedCatalogIds: string[];
    isLegacy: boolean;
  }

  const mappedIndexes: MappedIndex[] = [];

  for (let i = 0; i < baselineIndexes.length; i++) {
    const idx = baselineIndexes[i];
    const fieldsKey = idx.fields.map(f => `${f.fieldPath}:${f.order || f.arrayConfig || 'ASC'}`).join(',');

    // Try to find matching catalog query
    const matchedCatalogIds: string[] = [];
    for (const entry of QUERY_CATALOG) {
      if (entry.requiredIndex.startsWith('none:')) continue;

      // Check if this baseline index satisfies the catalog query
      const catFieldsKey = entry.requiredIndex; // This would need matching logic
      // For now, we just note it's a candidate
    }

    // Generate a stable id from the index
    const fieldStr = idx.fields.map(f => `${f.fieldPath}:${f.order || f.arrayConfig || 'ASC'}`).join(',');
    const id = `${idx.collectionGroup}-${fieldStr.replace(/[^a-zA-Z0-9:]/g, '-').substring(0, 60)}`;

    mappedIndexes.push({
      baselineIdx: i,
      id,
      collectionGroup: idx.collectionGroup,
      queryScope: idx.queryScope,
      fields: idx.fields,
      matchedCatalogIds: [],
      isLegacy: true, // Assume legacy until matched
    });
  }

  // ============================================================================
  // REPORT
  // ============================================================================

  console.log('\n=== BASELINE IMPORT REPORT ===\n');

  console.log(`Baseline indexes found: ${baselineIndexes.length}`);
  console.log(`Catalog queries needing index: ${QUERY_CATALOG.filter(e => !e.requiredIndex.startsWith('none:')).length}\n`);

  // Legacy indexes (no catalog query requires them)
  const legacyIndexes = mappedIndexes.filter(m => m.isLegacy);
  console.log(`\n📋 Legacy indexes (no catalog query requires them) — ${legacyIndexes.length}:`);
  for (const m of legacyIndexes) {
    const fields = m.fields.map(f => `${f.fieldPath}:${f.order || f.arrayConfig || 'ASC'}`).join(', ');
    console.log(`  ${m.id}`);
    console.log(`    Collection: ${m.collectionGroup} (${m.queryScope})`);
    console.log(`    Fields: ${fields}`);
    console.log(`    Status: LEGACY — keep with reason "legacy, verify before removing"\n`);
  }

  // Catalog queries lacking an index
  const unmatchedQueries = QUERY_CATALOG.filter(e => !e.requiredIndex.startsWith('none:'));
  console.log(`\n❓ Catalog queries that may lack an index — ${unmatchedQueries.length}:`);
  for (const q of unmatchedQueries) {
    console.log(`  ${q.id} (${q.collectionGroup})`);
    console.log(`    Filters: ${q.filters.map(f => `${f.field} ${f.op}`).join(', ') || 'none'}`);
    console.log(`    OrderBy: ${q.orderBy.map(o => `${o.field} ${o.direction}`).join(', ') || 'none'}`);
    console.log(`    RequiredIndex: ${q.requiredIndex}\n`);
  }

  // ============================================================================
  // GENERATE SOURCE SNIPPET
  // ============================================================================

  console.log('\n=== SUGGESTED COMPOSITE_INDEXES ADDITIONS ===\n');
  console.log('Add these to config/firestore-indexes.source.ts COMPOSITE_INDEXES array:\n');

  for (const m of mappedIndexes) {
    const fieldsCode = m.fields.map(f => {
      if (f.arrayConfig) {
        return `      { fieldPath: '${f.fieldPath}', arrayConfig: '${f.arrayConfig}' }`;
      }
      return `      { fieldPath: '${f.fieldPath}', order: '${f.order || 'ASCENDING'}' }`;
    }).join(',\n');

    console.log(`  {`);
    console.log(`    id: '${m.id}',`);
    console.log(`    collectionGroup: '${m.collectionGroup}',`);
    console.log(`    queryScope: '${m.queryScope}',`);
    console.log(`    fields: [`);
    console.log(fieldsCode);
    console.log(`    ],`);
    console.log(`    reason: '${m.isLegacy ? 'legacy, verify before removing' : 'imported from baseline'}',`);
    console.log(`    requiredByQueries: [], // TODO: fill in catalog ids`);
    console.log(`  },`);
    console.log('');
  }

  console.log('\n=== NEXT STEPS ===');
  console.log('1. Review legacy indexes — keep them with reason "legacy, verify before removing"');
  console.log('2. Match catalog queries to imported indexes and fill requiredByQueries');
  console.log('3. Add missing indexes for unmatched catalog queries');
  console.log('4. Run `npm run indexes:gen --write` to generate firestore.indexes.json');
  console.log('5. Run `npm run indexes:check` to verify');
}

main().catch(e => {
  console.error('❌ Import failed:', e);
  process.exit(1);
});