#!/usr/bin/env tsx
/**
 * Diff Live Indexes
 *
 * Compares the committed firestore.indexes.json with a live indexes export
 * (from `firebase firestore:indexes list --format=json` or console export).
 *
 * Outputs three lists:
 * - ONLY in live (would be DELETED by deploy)
 * - ONLY in file (will be CREATED)
 * - Identical
 *
 * Exits non-zero if "would be deleted" list is not empty, unless every
 * deletion is explicitly listed in config/indexes-allowed-deletions.json
 * with id, reason, approver, and date.
 *
 * Run: npx tsx scripts/diff-live-indexes.ts --live <live-indexes.json> [--allow-list <config/indexes-allowed-deletions.json>]
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const COMMITTED_PATH = join(__dirname, '../firestore.indexes.json');
const DEFAULT_ALLOW_LIST = join(__dirname, '../config/indexes-allowed-deletions.json');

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

interface AllowedDeletion {
  id: string;
  reason: string;
  approver: string;
  date: string; // ISO date
}

// ============================================================================
// NORMALIZATION
// ============================================================================

function normalizeIndex(idx: FirestoreIndexesJson['indexes'][0]): string {
  const fields = (idx.fields || [])
    .map(f => `${f.fieldPath}:${f.order || f.arrayConfig || 'ASC'}`)
    .sort()
    .join(',');
  return `${idx.collectionGroup}|${idx.queryScope}|${fields}`;
}

function normalizeOverride(fo: FirestoreIndexesJson['fieldOverrides'][0]): string {
  return `${fo.collectionGroup}|${fo.fieldPath}|${(fo.indexes || []).sort().join(',')}`;
}

function normalizeIndexesFile(data: FirestoreIndexesJson): {
  indexes: Map<string, FirestoreIndexesJson['indexes'][0]>;
  overrides: Map<string, FirestoreIndexesJson['fieldOverrides'][0]>;
} {
  const indexes = new Map<string, FirestoreIndexesJson['indexes'][0]>();
  const overrides = new Map<string, FirestoreIndexesJson['fieldOverrides'][0]>();

  if (data.indexes) {
    for (const idx of data.indexes) {
      indexes.set(normalizeIndex(idx), idx);
    }
  }
  if (data.fieldOverrides) {
    for (const fo of data.fieldOverrides) {
      overrides.set(normalizeOverride(fo), fo);
    }
  }

  return { indexes, overrides };
}

// ============================================================================
// ALLOW LIST
// ============================================================================

function loadAllowList(path: string): Map<string, AllowedDeletion> {
  const map = new Map<string, AllowedDeletion>();
  if (!existsSync(path)) return map;

  try {
    const data = JSON.parse(readFileSync(path, 'utf8'));
    const allowed = data.allowedDeletions || [];
    for (const a of allowed) {
      map.set(a.id, a);
    }
  } catch {
    // Ignore invalid allow list
  }
  return map;
}

// ============================================================================
// DIFF
// ============================================================================

function diffIndexes(
  fileIndexes: Map<string, FirestoreIndexesJson['indexes'][0]>,
  liveIndexes: Map<string, FirestoreIndexesJson['indexes'][0]>
): { onlyInFile: string[]; onlyInLive: string[]; identical: string[] } {
  const onlyInFile: string[] = [];
  const onlyInLive: string[] = [];
  const identical: string[] = [];

  for (const [key, idx] of fileIndexes) {
    if (liveIndexes.has(key)) {
      identical.push(key);
    } else {
      onlyInFile.push(key);
    }
  }

  for (const [key] of liveIndexes) {
    if (!fileIndexes.has(key)) {
      onlyInLive.push(key);
    }
  }

  return { onlyInFile, onlyInLive, identical };
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  const livePathIdx = args.indexOf('--live');
  const allowListIdx = args.indexOf('--allow-list');

  if (livePathIdx === -1 || livePathIdx + 1 >= args.length) {
    console.error('Usage: npx tsx scripts/diff-live-indexes.ts --live <live-indexes.json> [--allow-list <allow-list.json>]');
    process.exit(1);
  }

  const livePath = args[livePathIdx + 1];
  const allowListPath = allowListIdx !== -1 && allowListIdx + 1 < args.length
    ? args[allowListIdx + 1]
    : DEFAULT_ALLOW_LIST;

  console.log('🔍 Diffing live indexes...');
  console.log(`   Committed: ${COMMITTED_PATH}`);
  console.log(`   Live:      ${livePath}`);
  console.log(`   Allow list: ${allowListPath}\n`);

  // Load files
  if (!existsSync(COMMITTED_PATH)) {
    console.error('❌ Committed firestore.indexes.json not found');
    process.exit(1);
  }
  if (!existsSync(livePath)) {
    console.error('❌ Live indexes file not found:', livePath);
    process.exit(1);
  }

  const committed = JSON.parse(readFileSync(COMMITTED_PATH, 'utf8')) as FirestoreIndexesJson;
  const live = JSON.parse(readFileSync(livePath, 'utf8')) as FirestoreIndexesJson;

  // Normalize
  const { indexes: fileIndexes, overrides: fileOverrides } = normalizeIndexesFile(committed);
  const { indexes: liveIndexes, overrides: liveOverrides } = normalizeIndexesFile(live);

  // Load allow list
  const allowList = loadAllowList(allowListPath);

  // Diff indexes
  const { onlyInFile, onlyInLive, identical } = diffIndexes(fileIndexes, liveIndexes);

  // Diff overrides
  const { onlyInFile: onlyInFileOverrides, onlyInLive: onlyInLiveOverrides, identical: identicalOverrides } =
    diffIndexes(fileOverrides, liveOverrides);

  // Check deletions against allow list
  const unallowedDeletions: string[] = [];
  for (const key of onlyInLive) {
    if (!allowList.has(key)) {
      unallowedDeletions.push(key);
    }
  }
  for (const key of onlyInLiveOverrides) {
    if (!allowList.has(key)) {
      unallowedDeletions.push(`OVERRIDE:${key}`);
    }
  }

  // ============================================================================
  // OUTPUT
  // ============================================================================

  console.log('\n=== INDEXES DIFF ===');
  console.log(`Identical:           ${identical.length}`);
  console.log(`Will be CREATED:     ${onlyInFile.length}`);
  console.log(`Would be DELETED:    ${onlyInLive.length}`);

  if (onlyInFile.length > 0) {
    console.log('\n📥 Will be CREATED:');
    for (const key of onlyInFile) console.log(`  + ${key}`);
  }

  if (onlyInLive.length > 0) {
    console.log('\n📤 Would be DELETED:');
    for (const key of onlyInLive) {
      const allowed = allowList.has(key) ? ' ✅ (allowed)' : ' ❌ (NOT ALLOWED)';
      console.log(`  - ${key}${allowed}`);
    }
  }

  if (onlyInFileOverrides.length > 0) {
    console.log('\n📥 Overrides will be CREATED:');
    for (const key of onlyInFileOverrides) console.log(`  + ${key}`);
  }

  if (onlyInLiveOverrides.length > 0) {
    console.log('\n📤 Overrides would be DELETED:');
    for (const key of onlyInLiveOverrides) {
      const allowed = allowList.has(key) ? ' ✅ (allowed)' : ' ❌ (NOT ALLOWED)';
      console.log(`  - ${key}${allowed}`);
    }
  }

  if (identicalOverrides.length > 0) {
    console.log(`\nIdentical overrides: ${identicalOverrides.length}`);
  }

  // Exit code
  if (unallowedDeletions.length > 0) {
    console.error('\n❌ BLOCKED: The following deletions are not in the allow list:');
    for (const d of unallowedDeletions) console.error(`  - ${d}`);
    console.error('\nAdd them to the allow list with: id, reason, approver, date');
    process.exit(1);
  } else if (onlyInLive.length > 0 || onlyInLiveOverrides.length > 0) {
    console.warn('\n⚠️ All deletions are allowed. Deploy will proceed but these indexes will be deleted.');
    process.exit(0);
  } else {
    console.log('\n✅ No deletions. Deploy will only create new indexes.');
    process.exit(0);
  }
}

main().catch(e => {
  console.error('❌ Diff failed:', e);
  process.exit(1);
});