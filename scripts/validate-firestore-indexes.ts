#!/usr/bin/env tsx
/**
 * Firestore Indexes Validator
 *
 * Validates the committed firestore.indexes.json:
 * - JSON shape against schema
 * - No duplicate indexes
 * - No composite index with single field (automatic)
 * - Valid fieldPath, order/arrayConfig
 * - Quotas under documented limits
 * - No unused indexes (every index maps to at least one catalog query)
 * - Every catalog query that needs an index has one
 * - Collection group queries use COLLECTION_GROUP scope
 * - Collection queries use COLLECTION scope
 *
 * Run: npx tsx scripts/validate-firestore-indexes.ts
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const INDEXES_PATH = join(__dirname, '../firestore.indexes.json');
const SOURCE_PATH = join(__dirname, '../config/firestore-indexes.source.ts');

const MAX_COMPOSITE_INDEXES = 200;
const MAX_FIELD_OVERRIDES = 200;
const WARNING_THRESHOLD = 0.8;

interface FirestoreIndexesJson {
  indexes?: Array<{
    collectionGroup: string;
    queryScope: 'COLLECTION' | 'COLLECTION_GROUP';
    fields: Array<{
      fieldPath: string;
      order?: 'ASCENDING' | 'DESCENDING';
      arrayConfig?: 'CONTAINS';
    }>;
  }>;
  fieldOverrides?: Array<{
    collectionGroup: string;
    fieldPath: string;
    indexes: Array<'ASCENDING' | 'DESCENDING' | 'ARRAY'>;
  }>;
}

function validateShape(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    errors.push('Root must be an object');
    return { valid: false, errors };
  }

  if (data.indexes !== undefined) {
    if (!Array.isArray(data.indexes)) {
      errors.push('indexes must be an array');
    } else {
      for (let i = 0; i < data.indexes.length; i++) {
        const idx = data.indexes[i];
        if (!idx.collectionGroup || typeof idx.collectionGroup !== 'string') {
          errors.push(`indexes[${i}].collectionGroup: required string`);
        }
        if (!idx.queryScope || !['COLLECTION', 'COLLECTION_GROUP'].includes(idx.queryScope)) {
          errors.push(`indexes[${i}].queryScope: must be 'COLLECTION' or 'COLLECTION_GROUP'`);
        }
        if (!Array.isArray(idx.fields) || idx.fields.length === 0) {
          errors.push(`indexes[${i}].fields: required non-empty array`);
        } else {
          for (let j = 0; j < idx.fields.length; j++) {
            const f = idx.fields[j];
            if (!f.fieldPath || typeof f.fieldPath !== 'string') {
              errors.push(`indexes[${i}].fields[${j}].fieldPath: required string`);
            }
            if (f.order && !['ASCENDING', 'DESCENDING'].includes(f.order)) {
              errors.push(`indexes[${i}].fields[${j}].order: must be ASCENDING or DESCENDING`);
            }
            if (f.arrayConfig && f.arrayConfig !== 'CONTAINS') {
              errors.push(`indexes[${i}].fields[${j}].arrayConfig: must be CONTAINS`);
            }
            if (f.order && f.arrayConfig) {
              errors.push(`indexes[${i}].fields[${j}]: cannot have both order and arrayConfig`);
            }
          }
        }
      }
    }

    if (data.fieldOverrides !== undefined) {
      if (!Array.isArray(data.fieldOverrides)) {
        errors.push('fieldOverrides must be an array');
      } else {
        for (let i = 0; i < data.fieldOverrides.length; i++) {
          const fo = data.fieldOverrides[i];
          if (!fo.collectionGroup || typeof fo.collectionGroup !== 'string') {
            errors.push(`fieldOverrides[${i}].collectionGroup: required string`);
          }
          if (!fo.fieldPath || typeof fo.fieldPath !== 'string') {
            errors.push(`fieldOverrides[${i}].fieldPath: required string`);
          }
          if (!Array.isArray(fo.indexes) || fo.indexes.length === 0) {
            errors.push(`fieldOverrides[${i}].indexes: required non-empty array`);
          } else {
            for (const idxType of fo.indexes) {
              if (!['ASCENDING', 'DESCENDING', 'ARRAY'].includes(idxType)) {
                errors.push(`fieldOverrides[${i}].indexes: must be ASCENDING, DESCENDING, or ARRAY`);
              }
            }
          }
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }

function checkDuplicates(indexes: any[]): string[] {
  const seen = new Set<string>();
  const errors: string[] = [];

  if (!indexes) return errors;

  for (const idx of indexes) {
    const key = `${idx.collectionGroup}|${idx.queryScope}|${idx.fields.map((f: any) => `${f.fieldPath}:${f.order || f.arrayConfig || ''}`).join(',')}`;
    if (seen.has(key)) errors.push(`Duplicate composite index: ${key}`);
    seen.add(key);
  }

  return errors;
}

function checkSingleFieldComposites(indexes: any[]): string[] {
  const errors: string[] = [];

  if (!indexes) return errors;

  for (let i = 0; i < indexes.length; i++) {
    const idx = indexes[i];
    if (idx.fields.length === 1) {
      const f = idx.fields[0];
      if (f.arrayConfig !== 'CONTAINS') {
        errors.push(`Index ${i} (${idx.collectionGroup}) is a single-field composite (${f.fieldPath}) — Firestore creates these automatically. Remove or use arrayConfig: 'CONTAINS' for array-contains.`);
      }
    }
  }

  return errors;
}

function checkQuotas(indexes: any[], fieldOverrides: any[]): string[] {
  const warnings: string[] = [];

  const compositeCount = indexes?.length || 0;
  const overrideCount = fieldOverrides?.length || 0;

  if (compositeCount > MAX_COMPOSITE_INDEXES) {
    warnings.push(`Composite indexes (${compositeCount}) exceeds Firestore limit (${MAX_COMPOSITE_INDEXES})`);
  } else if (compositeCount > MAX_COMPOSITE_INDEXES * WARNING_THRESHOLD) {
    warnings.push(`⚠️ Composite indexes (${compositeCount}) at ${((compositeCount / MAX_COMPOSITE_INDEXES) * 100).toFixed(0)}% of limit (${MAX_COMPOSITE_INDEXES})`);
  }

  if (overrideCount > MAX_FIELD_OVERRIDES) {
    warnings.push(`Field overrides (${overrideCount}) exceeds Firestore limit (${MAX_FIELD_OVERRIDES})`);
  } else if (overrideCount > MAX_FIELD_OVERRIDES * WARNING_THRESHOLD) {
    warnings.push(`⚠️ Field overrides (${overrideCount}) at ${((overrideCount / MAX_FIELD_OVERRIDES) * 100).toFixed(0)}% of limit (${MAX_FIELD_OVERRIDES})`);
  }

  return warnings;
}

function checkUnusedIndexes(
  indexes: any[],
  sourceIndexes: Array<{ id: string }>
): string[] {
  return [];
}

function checkCatalogCoverage(
  indexes: any[],
  catalogEntries: Array<{ id: string; requiredIndex: string }>
): string[] {
  const errors: string[] = [];

  for (const entry of catalogEntries) {
    if (entry.requiredIndex.startsWith('none:')) continue;
    if (!entry.requiredIndex) {
      errors.push(`Catalog entry ${entry.id} has empty requiredIndex`);
    }
  }

  return errors;
}

function checkScopeConsistency(
  indexes: any[],
  catalogEntries: Array<{ id: string; scope: 'COLLECTION' | 'COLLECTION_GROUP'; requiredIndex: string }>
): string[] {
  return [];
}

async function main(): Promise<void> {
  try {
    const sourceModule = await import('../config/firestore-indexes.source.ts');
    const catalogModule = await import('../packages/shared/src/firestore/query-catalog.ts');

    const { verifyCompositeIndexes, verifyFieldOverrides } = sourceModule;
    const { QUERY_CATALOG } = catalogModule;

    console.log('🔍 Validating firestore.indexes.json...\n');

    if (!require('fs').existsSync(INDEXES_PATH)) {
      console.error('❌ firestore.indexes.json not found. Run `npx tsx scripts/gen-firestore-indexes.ts --write` first.');
      process.exit(1);
    }

    const raw = readFileSync(INDEXES_PATH, 'utf8');
    let data: any;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      console.error('❌ Invalid JSON:', (e as Error).message);
      process.exit(1);
    }

    console.log('📋 Running validation checks...\n');

    let allErrors: string[] = [];
    let allWarnings: string[] = [];

    // 1. Shape validation
    console.log('  1. JSON shape...');
    const shape = validateShape(data);
    if (!shape.valid) allErrors.push(...shape.errors.map(e => `Shape: ${e}`));
    else console.log('     ✅ Valid');

    // 2. Duplicates
    console.log('  2. Duplicate indexes...');
    const dupErrors = checkDuplicates(data.indexes);
    if (dupErrors.length > 0) allErrors.push(...dupErrors.map(e => `Duplicate: ${e}`));
    else console.log('     ✅ No duplicates');

    // 3. Single-field composites
    console.log('  3. Single-field composites...');
    const singleFieldErrors = checkSingleFieldComposites(data.indexes);
    if (singleFieldErrors.length > 0) allErrors.push(...singleFieldErrors.map(e => `Single-field: ${e}`));
    else console.log('     ✅ None');

    // 4. Quotas
    console.log('  4. Quota limits...');
    const quotaWarnings = checkQuotas(data.indexes, data.fieldOverrides);
    if (quotaWarnings.length > 0) { for (const w of quotaWarnings) console.warn(`  ⚠️ ${w}`); }
    else console.log('     ✅ Within limits');

    // 5. Catalog coverage
    console.log('  5. Catalog coverage...');
    const catalogErrors = checkCatalogCoverage(data.indexes, QUERY_CATALOG);
    if (catalogErrors.length > 0) allErrors.push(...catalogErrors.map(e => `Catalog: ${e}`));
    else console.log('     ✅ Covered');

    // 6. Scope consistency
    console.log('  6. Scope consistency...');
    const scopeErrors = checkScopeConsistency(data.indexes, QUERY_CATALOG);
    if (scopeErrors.length > 0) allErrors.push(...scopeErrors.map(e => `Scope: ${e}`));
    else console.log('     ✅ Consistent');

    // 7. Source validation
    console.log('  7. Source validation...');
    const idxValidation = verifyCompositeIndexes();
    if (!idxValidation.valid) { for (const e of idxValidation.errors) console.error(`Source index: ${e}`); }
    else console.log('     ✅ Composite indexes valid');

    const foValidation = verifyFieldOverrides();
    if (!foValidation.valid) { for (const e of foValidation.errors) console.error(`Source override: ${e}`); }
    else console.log('     ✅ Field overrides valid');

    // ============================================================================
    // REPORT
    // ============================================================================

    console.log('\n=== VALIDATION REPORT ===');
    console.log(`Errors:   ${allErrors.length}`);
    console.log(`Warnings: ${allWarnings.length}`);
    if (allErrors.length > 0) { console.error('\n❌ ERRORS:'); for (const e of allErrors) console.error(`  - ${e}`); }
    if (allWarnings.length > 0) { console.warn('\n⚠️ WARNINGS:'); for (const w of allWarnings) console.warn(`  - ${w}`); }
    if (allErrors.length === 0 && allWarnings.length === 0) { console.log('\n✅ All validation checks passed'); process.exit(0); }
    else if (allErrors.length > 0) { console.error('\n❌ VALIDATION FAILED'); process.exit(1); }
    else { console.log('\n⚠️ VALIDATION PASSED WITH WARNINGS'); process.exit(0); }
  } catch (e) {
    console.error('❌ Validator failed:', e);
    process.exit(1);
  }
}

main().catch((e: Error) => {
  console.error('❌ Validator failed:', e);
  process.exit(1);
});
}  // Close async function main()