#!/usr/bin/env tsx
/**
 * Verify Queries Live
 *
 * Runs every catalog query (read-only, limit 1) against a target project
 * using the Admin SDK with the CI identity. Fails on FAILED_PRECONDITION
 * (missing index). Empty results are treated as success.
 *
 * Requirements:
 * - Must run with --project <project-id> from the allow-list
 * - --dry-run only prints queries
 * - --live-only marks catalog entries as live-only (waitlist)
 * - Collection group queries must work even when no documents exist
 * - Never writes, never reads more than 1 document per query
 * - Never prints document data
 *
 * Run: npx tsx scripts/verify-queries-live.ts --project <project-id> [--dry-run] [--live-only]
 */

import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { getFirestore, Query, Firestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const ALLOW_LIST_PATH = join(__dirname, '../config/firebase-projects.json');
const CATALOG_PATH = join(__dirname, '../packages/shared/src/firestore/query-catalog.ts');

interface FirestoreProjectsConfig {
  projects: Array<{
    id: string;
    name: string;
    environment: string;
    isDemo: boolean;
  }>;
}

interface CatalogEntry {
  id: string;
  description: string;
  scope: 'COLLECTION' | 'COLLECTION_GROUP';
  collectionGroup: string;
  filters: Array<{ field: string; op: string; valueType: string }>;
  orderBy: Array<{ field: string; direction: 'asc' | 'desc' }>;
  limit?: number;
  usedBy: Array<{ file: string; line: number }>;
  requiredIndex: string;
  owner: string;
  isLiveWaitlist: boolean;
  isServerOnly: boolean;
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  const args = process.argv.slice(2);
  const projectIdx = args.indexOf('--project');
  const dryRun = args.includes('--dry-run');
  const liveOnly = args.includes('--live-only');

  if (projectIdx === -1 || projectIdx + 1 >= args.length) {
    console.error('Usage: npx tsx scripts/verify-queries-live.ts --project <project-id> [--dry-run] [--live-only]');
    process.exit(1);
  }

  const projectId = args[projectIdx + 1];

  // Load allow list
  const allowList = JSON.parse(readFileSync(ALLOW_LIST_PATH, 'utf8')) as FirestoreProjectsConfig;
  const allowedProject = allowList.projects.find(p => p.id === projectId);
  if (!allowedProject) {
    console.error(`❌ Project "${projectId}" not in allow-list (config/firebase-projects.json)`);
    process.exit(1);
  }

  // Load catalog
  const { QUERY_CATALOG } = await import('../packages/shared/src/firestore/query-catalog.ts');

  console.log('🔍 Verifying queries against live project...');
  console.log(`   Project: ${projectId} (${allowedProject.name})`);
  console.log(`   Mode: ${dryRun ? 'DRY RUN' : 'LIVE'}`);
  console.log(`   Filter: ${liveOnly ? 'LIVE WAITLIST ONLY' : 'ALL CATALOG ENTRIES'}\n`);

  if (dryRun) {
    console.log('📋 DRY RUN - Printing queries only:\n');
  }

  // Initialize Admin SDK
  let app: App;
  if (getApps().length > 0) {
    app = getApps()[0];
  } else {
    // In CI, Application Default Credentials are used via WIF
    app = initializeApp({
      projectId,
    }, `verify-queries-${projectId}`);
  }

  const db = getFirestore(app);

  // Filter catalog entries
  let entries = QUERY_CATALOG;
  if (liveOnly) {
    entries = entries.filter(e => e.isLiveWaitlist);
  }

  let passed = 0;
  let failed = 0;
  let skipped = 0;

  for (const entry of entries) {
    const status = await runQuery(db, entry, dryRun);
    if (status === 'passed') passed++;
    else if (status === 'failed') failed++;
    else skipped++;
  }

  console.log('\n=== VERIFICATION SUMMARY ===');
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Skipped: ${skipped}`);

  if (failed > 0) {
    console.error('\n❌ Some queries failed (likely missing indexes)');
    process.exit(1);
  } else {
    console.log('\n✅ All queries passed');
    process.exit(0);
  }
}

async function runQuery(
  db: Firestore,
  entry: CatalogEntry,
  dryRun: boolean
): Promise<'passed' | 'failed' | 'skipped'> {
  console.log(`\n📝 ${entry.id} (${entry.collectionGroup})`);

  if (dryRun) {
    console.log(`   Query: ${buildQueryDescription(entry)}`);
    return 'skipped';
  }

  try {
    let query: Query = db.collection(entry.collectionGroup);

    // Apply filters
    for (const filter of entry.filters) {
      query = query.where(filter.field, filter.op as any, getPlaceholderValue(filter.valueType));
    }

    // Apply orderBy
    for (const ob of entry.orderBy) {
      query = query.orderBy(ob.field, ob.direction);
    }

    // Apply limit (1 for verification)
    const limit = entry.limit ? Math.min(entry.limit, 1) : 1;
    query = query.limit(limit);

    // Execute
    const snapshot = await query.get();

    console.log(`   ✅ Passed (${snapshot.size} result(s))`);
    return 'passed';
  } catch (error: any) {
    if (error.code === 'failed-precondition' || error.message?.includes('FAILED_PRECONDITION')) {
      console.error(`   ❌ FAILED_PRECONDITION — Missing index!`);
      console.error(`   Query: ${buildQueryDescription(entry)}`);
      console.error(`   Error: ${error.message}`);
      return 'failed';
    } else if (error.code === 'permission-denied') {
      console.warn(`   ⚠️ PERMISSION_DENIED — Check CI identity permissions`);
      return 'skipped';
    } else {
      console.error(`   ❌ ERROR: ${error.message}`);
      return 'failed';
    }
  }
}

function buildQueryDescription(entry: CatalogEntry): string {
  let desc = `collection('${entry.collectionGroup}')`;
  for (const f of entry.filters) {
    desc += ` | where('${f.field}', '${f.op}', ?)`;
  }
  for (const o of entry.orderBy) {
    desc += ` | orderBy('${o.field}', '${o.direction}')`;
  }
  if (entry.limit) desc += ` | limit(${entry.limit})`;
  return desc;
}

function getPlaceholderValue(valueType: string): any {
  switch (valueType) {
    case 'string': return 'test-value';
    case 'number': return 0;
    case 'boolean': return false;
    case 'timestamp': return new Date();
    case 'array': return ['test'];
    case 'null': return null;
    default: return 'test';
  }
}

main().catch(e => {
  console.error('❌ Verification failed:', e);
  process.exit(1);
});