#!/usr/bin/env tsx
/**
 * scripts/gen-rules-fields.ts
 *
 * Generates two JSON files consumed by Firestore rules tests:
 *
 *   dist-scripts/server-only-fields.json  — fields clients may NEVER write
 *   dist-scripts/client-writable-fields.json — fields clients MAY write
 *
 * The Firestore rules emulator tests import these to build test cases
 * automatically, ensuring the rules and the schemas never drift.
 *
 * Usage:  npx tsx scripts/gen-rules-fields.ts
 */

import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SERVER_ONLY_FIELDS } from '../src/meta/server-only-fields.js';
import { CLIENT_WRITABLE_FIELDS } from '../src/meta/client-writable-fields.js';
import { PII_FIELDS } from '../src/meta/pii.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, '../dist-scripts');
mkdirSync(outDir, { recursive: true });

// Convert const tuples to plain string arrays for JSON serialization
function toPlain(
  registry: Record<string, readonly string[]>
): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(registry).map(([k, v]) => [k, [...v]])
  );
}

// Server-only
const serverOnlyPath = join(outDir, 'server-only-fields.json');
writeFileSync(serverOnlyPath, JSON.stringify(toPlain(SERVER_ONLY_FIELDS as Record<string, readonly string[]>), null, 2), 'utf8');
console.log(`✅ Wrote server-only-fields.json (${Object.keys(SERVER_ONLY_FIELDS).length} entities)`);

// Client-writable
const clientWritablePath = join(outDir, 'client-writable-fields.json');
writeFileSync(clientWritablePath, JSON.stringify(toPlain(CLIENT_WRITABLE_FIELDS as Record<string, readonly string[]>), null, 2), 'utf8');
console.log(`✅ Wrote client-writable-fields.json (${Object.keys(CLIENT_WRITABLE_FIELDS).length} entities)`);

// PII fields
const piiPath = join(outDir, 'pii-fields.json');
writeFileSync(piiPath, JSON.stringify(toPlain(PII_FIELDS as Record<string, readonly string[]>), null, 2), 'utf8');
console.log(`✅ Wrote pii-fields.json (${Object.keys(PII_FIELDS).length} entities)`);

console.log('\nAll outputs written to:', outDir);
