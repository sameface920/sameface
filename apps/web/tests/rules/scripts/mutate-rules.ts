#!/usr/bin/env tsx
/**
 * MUTATION TESTING FOR FIRESTORE RULES
 *
 * Reads the rules file, produces MUTANTS as temporary copies,
 * and runs the test suite against each mutant.
 * A mutant is KILLED if at least one test fails.
 * Surviving mutants indicate gaps in the test suite.
 *
 * Run: npx tsx apps/web/tests/rules/scripts/mutate-rules.ts
 */

import { readFileSync, writeFileSync, mkdirSync, rmSync, mkdtempSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';
import { tmpdir } from 'os';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const RULES_PATH = join(__dirname, '../../firestore.rules');
const TEST_CMD = 'npx vitest run apps/web/tests/rules/cross-tenant.test.ts apps/web/tests/rules/server-only-fields.test.ts apps/web/tests/rules/client-writable-fields.test.ts apps/web/tests/rules/immutable-fields.test.ts --reporter=verbose';

const RULES_SOURCE = readFileSync(RULES_PATH, 'utf8');
const MUTANT_DIR = mkdtempSync(join(tmpdir(), 'rules-mutants-'));

console.log(`🧬 Mutation testing started`);
console.log(`   Rules: ${RULES_PATH}`);
console.log(`   Mutants dir: ${MUTANT_DIR}`);
console.log(`   Test command: ${TEST_CMD}\n`);

// ============================================================================
// MUTATION OPERATORS
// ============================================================================

interface Mutation {
  id: string;
  operator: string;
  line: number;
  original: string;
  mutated: string;
}

function applyMutations(source: string, mutations: Mutation[]): string {
  const lines = source.split('\n');
  // Sort by line descending so line numbers don't shift
  mutations.sort((a, b) => b.line - a.line);

  for (const m of mutations) {
    const idx = m.line - 1;
    if (idx >= 0 && idx < lines.length) {
      if (lines[idx].trim() === m.original.trim()) {
        lines[idx] = lines[idx].replace(m.original, m.mutated);
      } else {
        console.warn(`  ⚠️  Line ${m.line} mismatch for ${m.id}: expected "${m.original.trim()}", got "${lines[idx]?.trim()}"`);
      }
    }
  }
  return lines.join('\n');
}

// ============================================================================
// DEFINE MUTATIONS
// ============================================================================

const MUTATIONS: Mutation[] = [];

const lines = RULES_SOURCE.split('\n');

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const lineNum = i + 1;
  const trimmed = line.trim();

  // 1. Replace isActiveMember(...) with true/false
  if (trimmed.includes('isActiveMember(')) {
    MUTATIONS.push({
      id: `isActiveMember-true-${lineNum}`,
      operator: 'replace-isActiveMember-with-true',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/isActiveMember\([^)]+\)/g, 'true'),
    });
    MUTATIONS.push({
      id: `isActiveMember-false-${lineNum}`,
      operator: 'replace-isActiveMember-with-false',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/isActiveMember\([^)]+\)/g, 'false'),
    });
  }

  // 2. Replace canRead/canEdit/isAdminOf with true/false
  for (const fn of ['canRead', 'canEdit', 'isAdminOf']) {
    if (trimmed.includes(`${fn}(`)) {
      MUTATIONS.push({
        id: `${fn}-true-${lineNum}`,
        operator: `replace-${fn}-with-true`,
        line: lineNum,
        original: trimmed,
        mutated: trimmed.replace(new RegExp(`${fn}\\([^)]+\\)`, 'g'), 'true'),
      });
      MUTATIONS.push({
        id: `${fn}-false-${lineNum}`,
        operator: `replace-${fn}-with-false`,
        line: lineNum,
        original: trimmed,
        mutated: trimmed.replace(new RegExp(`${fn}\\([^)]+\\)`, 'g'), 'false'),
      });
    }
  }

  // 3. Flip && to || and || to &&
  if (trimmed.includes('&&') && !trimmed.startsWith('//')) {
    MUTATIONS.push({
      id: `and-to-or-${lineNum}`,
      operator: 'flip-and-to-or',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/&&/g, '||'),
    });
  }
  if (trimmed.includes('||') && !trimmed.startsWith('//')) {
    MUTATIONS.push({
      id: `or-to-and-${lineNum}`,
      operator: 'flip-or-to-and',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/\|\|/g, '&&'),
    });
  }

  // 4. Flip == to !=
  if (trimmed.includes('==') && !trimmed.includes('!=') && !trimmed.startsWith('//')) {
    MUTATIONS.push({
      id: `eq-to-neq-${lineNum}`,
      operator: 'flip-eq-to-neq',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/==/g, '!='),
    });
  }

  // 5. Delete status == 'active' check
  if (trimmed.includes("status == 'active'") || trimmed.includes('status == "active"')) {
    MUTATIONS.push({
      id: `delete-active-check-${lineNum}`,
      operator: 'delete-active-check',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/\s*&&\s*status\s*==\s*['"]active['"]/g, ''),
    });
  }

  // 6. Delete workspaceActive check
  if (trimmed.includes('workspaceActive(')) {
    MUTATIONS.push({
      id: `delete-workspaceActive-${lineNum}`,
      operator: 'delete-workspaceActive-check',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/\s*&&\s*workspaceActive\([^)]+\)/g, ''),
    });
  }

  // 7. Delete hasOnly restriction
  if (trimmed.includes('hasOnly(')) {
    MUTATIONS.push({
      id: `delete-hasOnly-${lineNum}`,
      operator: 'delete-hasOnly',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/\s*&&\s*hasOnly\([^)]+\)/g, ''),
    });
  }

  // 8. Widen hasOnly lists (add one extra key)
  if (trimmed.includes('hasOnly(') && trimmed.includes('[')) {
    MUTATIONS.push({
      id: `widen-hasOnly-${lineNum}`,
      operator: 'widen-hasOnly',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/hasOnly\(\[([^\]]+)\]/, (match, contents) => {
        return `hasOnly([${contents}, 'hackedField'])`;
      }),
    });
  }

  // 9. Remove createdAt == request.time check
  if (trimmed.includes('createdAt == request.time') || trimmed.includes('createdAtNow()')) {
    MUTATIONS.push({
      id: `delete-createdAt-check-${lineNum}`,
      operator: 'delete-createdAt-check',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/\s*&&\s*(createdAt\s*==\s*request\.time|createdAtNow\(\))/g, ''),
    });
  }

  // 10. Remove one entire allow statement
  if (/^\s*allow\s+(get|list|create|update|delete)\s*:/.test(trimmed) && !trimmed.includes('if false')) {
    MUTATIONS.push({
      id: `delete-allow-${lineNum}`,
      operator: 'delete-allow-statement',
      line: lineNum,
      original: trimmed,
      mutated: `// MUTATED: ${trimmed}`,
    });
  }

  // 11. Change operation (get to read, create to write) - only in catch-all
  if (trimmed.includes('allow get, list, create, update, delete:') && trimmed.includes('if false')) {
    MUTATIONS.push({
      id: `change-operations-${lineNum}`,
      operator: 'change-operations',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace('allow get, list, create, update, delete:', 'allow read, write:'),
    });
  }

  // 12. Delete one match block (find match blocks and comment them)
  if (/^\s*match\s+\//.test(trimmed) && !trimmed.includes('{document=**}')) {
    MUTATIONS.push({
      id: `delete-match-block-${lineNum}`,
      operator: 'delete-match-block',
      line: lineNum,
      original: trimmed,
      mutated: `// MUTATED BLOCK: ${trimmed}`,
    });
  }

  // 13. Swap role names (editor and viewer in hasOnly or role checks)
  if (trimmed.includes("'editor'") && trimmed.includes("'viewer'")) {
    MUTATIONS.push({
      id: `swap-roles-${lineNum}`,
      operator: 'swap-editor-viewer',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/'editor'/g, '___EDITOR___').replace(/'viewer'/g, "'editor'").replace(/___EDITOR___/g, "'viewer'"),
    });
  }

  // 14. Drop size limit check
  if (trimmed.includes('.size()') && (trimmed.includes('<=') || trimmed.includes('<'))) {
    MUTATIONS.push({
      id: `drop-size-limit-${lineNum}`,
      operator: 'drop-size-limit',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/\.size\(\)\s*(<=|<)\s*\w+\(\)/g, '.size() <= 999999'),
    });
  }

  // 15. Replace request.auth.uid with request.auth != null
  if (trimmed.includes('request.auth.uid')) {
    MUTATIONS.push({
      id: `auth-uid-to-auth-exists-${lineNum}`,
      operator: 'replace-auth-uid-with-auth-exists',
      line: lineNum,
      original: trimmed,
      mutated: trimmed.replace(/request\.auth\.uid/g, 'request.auth != null'),
    });
  }
}

console.log(`📝 Generated ${MUTATIONS.length} mutations\n`);

// ============================================================================
// RUN MUTANTS
// ============================================================================

interface MutantResult {
  mutation: Mutation;
  killed: boolean;
  error?: string;
  output?: string;
}

const results: MutantResult[] = [];
const TIMEOUT_MS = 120000; // 2 minutes per mutant

for (let i = 0; i < MUTATIONS.length; i++) {
  const mutation = MUTATIONS[i];
  console.log(`\n[${i + 1}/${MUTATIONS.length}] Testing ${mutation.id} (${mutation.operator})`);
  console.log(`   Line ${mutation.line}: ${mutation.original.substring(0, 80)}...`);

  const mutantSource = applyMutations(RULES_SOURCE, [mutation]);
  const mutantPath = join(MUTANT_DIR, `mutant-${mutation.id}.rules`);
  writeFileSync(mutantPath, mutantSource);

  // Run tests with mutant rules
  const startTime = Date.now();
  const child = spawnSync('bash', ['-c', `RULES_FILE="${mutantPath}" ${TEST_CMD}`], {
    cwd: join(__dirname, '../../../..'),
    timeout: TIMEOUT_MS,
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
    env: { ...process.env, FORCE_COLOR: '1' },
  });
  const duration = Date.now() - startTime;

  const killed = child.status !== 0;
  const output = child.stdout + child.stderr;

  const result: MutantResult = {
    mutation,
    killed,
    error: child.error?.message,
    output: output.substring(0, 500),
  };

  results.push(result);

  if (killed) {
    console.log(`   ✅ KILLED (${duration}ms)`);
  } else {
    console.log(`   ❌ SURVIVED (${duration}ms)`);
    if (output) console.log(`   Output: ${output.substring(0, 200)}`);
  }

  // Clean up mutant file
  try { rmSync(mutantPath); } catch {}
}

// ============================================================================
// REPORT
// ============================================================================

const killed = results.filter(r => r.killed).length;
const survived = results.filter(r => !r.killed).length;
const total = results.length;
const score = total > 0 ? ((killed / total) * 100).toFixed(1) : '100';

console.log('\n' + '='.repeat(60));
console.log('MUTATION TESTING REPORT');
console.log('='.repeat(60));
console.log(`Total mutants:  ${total}`);
console.log(`Killed:         ${killed}`);
console.log(`Survived:       ${survived}`);
console.log(`Mutation Score: ${score}%`);
console.log('='.repeat(60));

if (survived > 0) {
  console.log('\n🔴 SURVIVING MUTANTS (gaps in test suite):');
  for (const r of results.filter(r => !r.killed)) {
    console.log(`  - ${r.mutation.id}: ${r.mutation.operator} at line ${r.mutation.line}`);
    console.log(`    Original: ${r.mutation.original.substring(0, 100)}`);
    console.log(`    Mutated:  ${r.mutation.mutated.substring(0, 100)}`);
  }
}

// Generate markdown report
const fs = require('fs');
const reportPath = join(__dirname, '../../../docs/security/mutation-report.md');

let report = '# Mutation Testing Report\n\n';
report += `Generated: ${new Date().toISOString()}\n\n`;
report += `Rules file: ${RULES_PATH}\n`;
report += `Test command: ${TEST_CMD}\n\n`;

report += '## Summary\n\n';
report += '| Metric | Value |\n';
report += '|--------|-------|\n';
report += `| Total Mutants | ${total} |\n`;
report += `| Killed | ${killed} |\n`;
report += `| Survived | ${survived} |\n`;
report += `| Mutation Score | ${score}% |\n\n`;

if (survived > 0) {
  report += '## Surviving Mutants (Require New Tests)\n\n';
  report += '| ID | Operator | Line | Original Code | Mutated Code |\n';
  report += '|----|----------|------|---------------|--------------|\n';

  for (const r of results.filter(r => !r.killed)) {
    report += `| ${r.mutation.id} | ${r.mutation.operator} | ${r.mutation.line} | \`${r.mutation.original.substring(0, 80)}\` | \`${r.mutation.mutated.substring(0, 80)}\` |\n`;
  }

  report += '\n### Action Required\n\n';
  report += 'For each surviving mutant:\n';
  report += '1. Understand what behavior the mutant changes\n';
  report += '2. Add a test that detects this change (kills the mutant)\n';
  report += '3. Re-run mutation testing\n';
  report += '4. If mutant is equivalent (no behavior change), document why\n\n';
}

report += '## All Mutations\n\n';
report += '| ID | Operator | Line | Killed |\n';
report += '|----|----------|------|--------|\n';
for (const r of results) {
  report += `| ${r.mutation.id} | ${r.mutation.operator} | ${r.mutation.line} | ${r.killed ? '✅' : '❌'} |\n`;
}

fs.writeFileSync(reportPath, report);
console.log(`\n📊 Mutation report written to ${reportPath}`);

// Clean up mutant directory
try { rmSync(MUTANT_DIR, { recursive: true }); } catch {}

// Exit with error code if survivors exist
if (survived > 0) {
  console.log('\n⚠️  Mutation testing incomplete - survivors found');
  process.exit(1);
} else {
  console.log('\n✅ All mutants killed - test suite is strong!');
  process.exit(0);
}