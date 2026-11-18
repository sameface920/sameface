#!/usr/bin/env tsx
/**
 * Query Catalog Guard Script
 *
 * Scans the codebase for Firestore query-building calls and verifies
 * that every usage is covered by an entry in the query catalog.
 *
 * Run: npx tsx scripts/check-query-catalog.ts
 * Fails with non-zero exit code if unmatched calls are found.
 */

import { readFileSync, readdirSync } from 'fs';
import { join, relative, extname } from 'path';
import { fileURLToPath } from 'url';
import { QUERY_CATALOG } from '../packages/shared/src/firestore/query-catalog.ts';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const ROOT = join(__dirname, '..');

// ============================================================================
// CONFIGURATION
// ============================================================================

// Files/directories to scan
const SCAN_DIRS = [
  'apps/web/src',
  'waitlist-validator/src',
  'packages/shared/src',
] as const;

// File extensions to scan
const EXTENSIONS = ['.ts', '.tsx'] as const;

// Patterns that indicate Firestore query building
const QUERY_PATTERNS = [
  // .where("field", "==", value)
  /\.(where)\s*\(/g,
  // .orderBy("field", "desc")
  /\.(orderBy)\s*\(/g,
  // .limit(10)
  /\.(limit)\s*\(/g,
  // .startAfter(doc)
  /\.(startAfter|startAt|endAt|endBefore)\s*\(/g,
  // collectionGroup("collection")
  /collectionGroup\s*\(/g,
  // collection(db, "collection")
  /collection\s*\(/g,
  // query(...)
  /\bquery\s*\(/g,
  // getDocs(query)
  /\bgetDocs\s*\(/g,
  // getDoc(ref)
  /\bgetDoc\s*\(/g,
  // onSnapshot(query, ...)
  /\bonSnapshot\s*\(/g,
] as const;

// Allow-list for false positives: file -> array of { pattern, reason }
const ALLOW_LIST: Record<string, Array<{ pattern: RegExp; reason: string }>> = {
  'scripts/check-query-catalog.ts': [
    { pattern: /QUERY_PATTERNS/, reason: 'Self-referential pattern definitions' },
    { pattern: /\.(where|orderBy|limit|startAfter|collectionGroup|collection|query|getDocs|getDoc|onSnapshot)\s*\(/, reason: 'Pattern definitions' },
  ],
  'packages/shared/scripts/lint-rules.ts': [
    { pattern: /collectionGroup/, reason: 'Static analysis of rules file, not actual query' },
  ],
  'apps/web/tests/rules/cross-tenant.test.ts': [
    { pattern: /\.where\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /\.orderBy\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /\.limit\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /\.startAfter\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /collectionGroup\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /collection\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /query\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /getDocs\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /getDoc\(/, reason: 'Test file - exercises rules, not production query' },
    { pattern: /onSnapshot\(/, reason: 'Test file - exercises rules, not production query' },
  ],
  'apps/web/tests/rules/immutable-fields.test.ts': [
    { pattern: /\.limit\(/, reason: 'Test file' },
    { pattern: /collection\(/, reason: 'Test file' },
  ],
  'apps/web/tests/rules/waitlist-live.test.ts': [
    { pattern: /\.limit\(/, reason: 'Test file' },
    { pattern: /collection\(/, reason: 'Test file' },
  ],
  'apps/web/tests/rules/server-only-fields.test.ts': [
    { pattern: /\.limit\(/, reason: 'Test file' },
  ],
  'apps/web/tests/rules/client-writable-fields.test.ts': [
    { pattern: /\.limit\(/, reason: 'Test file' },
  ],
  'apps/web/tests/rules/server-only-fields.test.ts': [
    { pattern: /\.limit\(/, reason: 'Test file' },
  ],
  'packages/shared/tests/security/rules.test.ts': [
    { pattern: /\.limit\(/, reason: 'Test file' },
    { pattern: /collection\(/, reason: 'Test file' },
  ],
  'waitlist-validator/src/lib/firestore.ts': [
    // These ARE production queries - should NOT be allow-listed
    // They must be in the catalog
  ],
  'waitlist-validator/src/app/api/auth/sync-google/route.ts': [
    // Production query - should be in catalog
  ],
  'apps/web/scripts/repair-provision.ts': [
    // Production queries (server scripts) - should be in the catalog
  ],
} as const;

// ============================================================================
// HELPERS
// ============================================================================

function isAllowListed(file: string, line: string, pattern: RegExp): boolean {
  const entries = ALLOW_LIST[file];
  if (!entries) return false;
  return entries.some(e => e.pattern.test(line));
}

function findQueryCalls(filePath: string, content: string): Array<{ line: number; pattern: string; snippet: string }> {
  const results: Array<{ line: number; pattern: string; snippet: string }> = [];
  const lines = content.split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    // Skip comments and strings (basic heuristic)
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('#')) continue;

    for (const pattern of QUERY_PATTERNS) {
      if (pattern.test(line)) {
        if (!isAllowListed(filePath, line, pattern)) {
          results.push({
            line: lineNum,
            pattern: pattern.toString(),
            snippet: line.trim().substring(0, 120),
          });
        }
      }
    }
  }

  return results;
}

function scanDirectory(dir: string): Array<{ file: string; calls: Array<{ line: number; pattern: string; snippet: string }> }> {
  const results: Array<{ file: string; calls: Array<{ line: number; pattern: string; snippet: string }> }> = [];

  function walk(currentDir: string) {
    const entries = readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (!entry.name.startsWith('.') && entry.name !== 'node_modules' && entry.name !== 'dist' && entry.name !== '.next') {
          walk(fullPath);
        }
      } else if (entry.isFile()) {
        const ext = extname(entry.name);
        if (EXTENSIONS.includes(ext as any)) {
          const content = readFileSync(fullPath, 'utf8');
          const calls = findQueryCalls(fullPath, content);
          if (calls.length > 0) {
            const relPath = relative(ROOT, fullPath);
            results.push({ file: relPath, calls });
          }
        }
      }
    }
  }

  for (const scanDir of SCAN_DIRS) {
    const fullScanDir = join(ROOT, scanDir);
    if (require('fs').existsSync(fullScanDir)) {
      walk(fullScanDir);
    }
  }

  return results;
}

// ============================================================================
// MATCH CALLS TO CATALOG
// ============================================================================

function matchCallToCatalog(call: { file: string; line: number; pattern: string; snippet: string }): { entryId: string; match: boolean; reason?: string } {
  // This is a heuristic matcher - in practice you'd parse the actual query
  // For now, we use the usedBy references in the catalog
  for (const entry of QUERY_CATALOG) {
    for (const ref of entry.usedBy) {
      if (call.file === ref.file && call.line === ref.line) {
        return { entryId: entry.id, match: true };
      }
      // If line is close (within 2 lines), consider it a match
      if (call.file === ref.file && Math.abs(call.line - ref.line) <= 2) {
        return { entryId: entry.id, match: true };
      }
    }
  }
  return { entryId: '', match: false, reason: 'No catalog entry references this file:line' };
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  console.log('🔍 Scanning for Firestore query calls...\n');

  const scanResults = scanDirectory(ROOT);

  let totalCalls = 0;
  let matched = 0;
  let unmatched: Array<{ file: string; line: number; pattern: string; snippet: string; reason: string }> = [];

  for (const { file, calls } of scanResults) {
    for (const call of calls) {
      totalCalls++;
      const match = matchCallToCatalog({ file, ...call });
      if (match.match) {
        matched++;
        console.log(`  ✅ ${file}:${call.line} → ${match.entryId}`);
      } else {
        unmatched.push({ file, ...call, reason: match.reason || 'No matching catalog entry' });
        console.log(`  ❌ ${file}:${call.line} — ${call.snippet}`);
      }
    }
  }

  console.log('\n=== SUMMARY ===');
  console.log(`Total query calls found: ${totalCalls}`);
  console.log(`Matched to catalog: ${matched}`);
  console.log(`Unmatched: ${unmatched.length}`);

  if (unmatched.length > 0) {
    console.log('\n❌ UNMATCHED CALLS (must be added to catalog):');
    for (const u of unmatched) {
      console.log(`  ${u.file}:${u.line} — ${u.snippet}`);
      console.log(`    Reason: ${u.reason}`);
    }
    process.exit(1);
  } else {
    console.log('\n✅ All query calls covered by catalog');
    process.exit(0);
  }
}

main().catch(e => {
  console.error('❌ Guard script failed:', e);
  process.exit(1);
});