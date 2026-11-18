#!/usr/bin/env tsx
/**
 * Firestore Indexes Generator
 *
 * Generates firestore.indexes.json deterministically from the source file.
 * Default mode: check (compare with committed file, exit non-zero on difference)
 * --write mode: write the generated file
 *
 * Run: npx tsx scripts/gen-firestore-indexes.ts [--write]
 */

import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const SOURCE_PATH = join(__dirname, '../config/firestore-indexes.source.ts');
const OUTPUT_PATH = join(__dirname, '../firestore.indexes.json');

const args = process.argv.slice(2);
const WRITE_MODE = args.includes('--write');

// ============================================================================
// GENERATE
// ============================================================================

async function generateIndexesJson(): Promise<string> {
  const { COMPOSITE_INDEXES, FIELD_OVERRIDES } = await import('../config/firestore-indexes.source.ts');

  const output = {
    indexes: COMPOSITE_INDEXES.map(idx => ({
      collectionGroup: idx.collectionGroup,
      queryScope: idx.queryScope,
      fields: idx.fields.map(f => ({
        fieldPath: f.fieldPath,
        ...(f.order ? { order: f.order } : {}),
        ...(f.arrayConfig ? { arrayConfig: f.arrayConfig } : {}),
      })),
    })),
    fieldOverrides: FIELD_OVERRIDES.map(fo => ({
      collectionGroup: fo.collectionGroup,
      fieldPath: fo.fieldPath,
      indexes: fo.indexes,
    })),
  };

  // Deterministic formatting: 2-space indent, trailing newline, no timestamps
  return JSON.stringify(output, null, 2) + '\n';
}

// ============================================================================
// MAIN
// ============================================================================

async function main() {
  console.log('🔧 Generating firestore.indexes.json...');
  console.log(`   Source: ${SOURCE_PATH}`);
  console.log(`   Output: ${OUTPUT_PATH}`);
  console.log(`   Mode: ${WRITE_MODE ? 'write' : 'check'}\n`);

  const generated = await generateIndexesJson();

  if (WRITE_MODE) {
    writeFileSync(OUTPUT_PATH, generated, 'utf8');
    console.log('✅ Written to firestore.indexes.json');
  } else {
    // Check mode: compare with committed file
    if (!require('fs').existsSync(OUTPUT_PATH)) {
      console.error('❌ firestore.indexes.json does not exist. Run with --write to create it.');
      process.exit(1);
    }

    const committed = readFileSync(OUTPUT_PATH, 'utf8');
    if (committed === generated) {
      console.log('✅ firestore.indexes.json matches generated output');
      process.exit(0);
    } else {
      console.error('❌ firestore.indexes.json differs from generated output');
      console.error('   Run with --write to update, or fix the source file.');

      // Show diff
      const committedLines = committed.split('\n');
      const generatedLines = generated.split('\n');
      const maxLines = Math.max(committedLines.length, generatedLines.length);
      for (let i = 0; i < maxLines; i++) {
        const c = committedLines[i] || '';
        const g = generatedLines[i] || '';
        if (c !== g) {
          console.error(`   Line ${i + 1}:`);
          console.error(`     committed: ${c}`);
          console.error(`     generated: ${g}`);
        }
      }
      process.exit(1);
    }
  }
}

main().catch(e => {
  console.error('❌ Generator failed:', e);
  process.exit(1);
});