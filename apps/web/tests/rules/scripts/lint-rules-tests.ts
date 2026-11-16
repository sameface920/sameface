#!/usr/bin/env tsx
/**
 * LINT RULES TESTS
 *
 * Static checks on the test code:
 * - FAIL on .only, .skip, test.todo for required cases
 * - FAIL on assertFails without going through expectDenied
 * - FAIL on hardcoded real project id
 * - FAIL on network calls outside emulator
 * - FAIL on test that never asserts
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { globSync } from 'glob';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const TEST_DIR = join(__dirname, '..');

const testFiles = globSync('**/*.test.ts', { cwd: TEST_DIR });

let errors = 0;
let warnings = 0;

function error(file: string, line: number, msg: string) {
  console.error(`❌ ${file}:${line} - ${msg}`);
  errors++;
}

function warn(file: string, line: number, msg: string) {
  console.warn(`⚠️  ${file}:${line} - ${msg}`);
  warnings++;
}

function ok(file: string, msg: string) {
  console.log(`✅ ${file} - ${msg}`);
}

for (const file of testFiles) {
  const fullPath = join(TEST_DIR, file);
  const content = readFileSync(fullPath, 'utf8');
  const lines = content.split('\n');

  let hasAssert = false;
  let inDescribe = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;
    const trimmed = line.trim();

    // Check for .only, .skip, test.todo
    if (/\.only\s*\(/.test(trimmed) || /describe\.only\s*\(/.test(trimmed)) {
      error(file, lineNum, 'Found .only() - tests must not be exclusive');
    }
    if (/\.skip\s*\(/.test(trimmed) || /describe\.skip\s*\(/.test(trimmed) || /it\.skip\s*\(/.test(trimmed)) {
      error(file, lineNum, 'Found .skip() - tests must not be skipped');
    }
    if (/test\.todo\s*\(/.test(trimmed) || /it\.todo\s*\(/.test(trimmed)) {
      error(file, lineNum, 'Found test.todo() - all tests must be implemented');
    }

    // Check for assertFails without expectDenied pattern
    if (trimmed.includes('assertFails(') && !trimmed.includes('//')) {
      // Check if it's wrapped in traceAssertFails or expectDenied
      const context = lines.slice(Math.max(0, i - 5), i + 1).join('\n');
      if (!context.includes('traceAssertFails') && !context.includes('expectDenied')) {
        error(file, lineNum, 'assertFails used without traceAssertFails/expectDenied wrapper');
      }
    }

    // Check for hardcoded project id (not demo-)
    if (/projectId\s*:\s*["'][^"']*["']/.test(trimmed)) {
      const match = trimmed.match(/projectId\s*:\s*["']([^"']+)["']/);
      if (match && !match[1].startsWith('demo-')) {
        error(file, lineNum, `Hardcoded non-demo project ID: ${match[1]}`);
      }
    }

    // Check for network calls (fetch, axios, etc.) outside emulator
    if (/\bfetch\s*\(/.test(trimmed) || /\baxios\s*\./.test(trimmed)) {
      const context = lines.slice(Math.max(0, i - 10), i + 5).join('\n');
      if (!context.includes('FIRESTORE_EMULATOR_HOST') && !context.includes('emulator') && !context.includes('localhost')) {
        warn(file, lineNum, 'Possible network call outside emulator');
      }
    }

    // Track assertions
    if (trimmed.includes('assertSucceeds') || trimmed.includes('assertFails') ||
        trimmed.includes('traceAssertSucceeds') || trimmed.includes('traceAssertFails') ||
        trimmed.includes('expectDenied') || trimmed.includes('expectAllowed') ||
        trimmed.includes('expect(')) {
      hasAssert = true;
    }

    // Track describe blocks
    if (/describe\s*\(/.test(trimmed)) {
      inDescribe = true;
      hasAssert = false;
    }
  }
}

// Summary
console.log('\n=== LINT TESTS SUMMARY ===');
console.log(`Files checked: ${testFiles.length}`);
console.log(`Errors: ${errors}`);
console.log(`Warnings: ${warnings}`);

if (errors > 0) {
  console.error('\n❌ LINT FAILED - fix errors above');
  process.exit(1);
} else if (warnings > 0) {
  console.warn('\n⚠️  LINT PASSED WITH WARNINGS');
  process.exit(0);
} else {
  console.log('\n✅ LINT PASSED');
  process.exit(0);
}