#!/usr/bin/env tsx
/**
 * scripts/lint-rules.ts
 *
 * Lints the Firestore security rules file for common mistakes and
 * validates that constants match packages/shared/src/limits.ts.
 *
 * Run: npx tsx scripts/lint-rules.ts
 */

import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const RULES_PATH = join(__dirname, '../../../apps/web/firestore.rules');
const LIMITS_PATH = join(__dirname, '../src/limits.ts');

const rulesContent = readFileSync(RULES_PATH, 'utf8');
const limitsContent = readFileSync(LIMITS_PATH, 'utf8');

let errors = 0;
let warnings = 0;

function error(msg: string, line?: number) {
  console.error(`❌ ERROR${line ? ` (line ${line})` : ''}: ${msg}`);
  errors++;
}

function warn(msg: string, line?: number) {
  console.warn(`⚠️  WARN${line ? ` (line ${line})` : ''}: ${msg}`);
  warnings++;
}

function ok(msg: string) {
  console.log(`✅ ${msg}`);
}

// ============================================================================
// 1. Check for forbidden patterns
// ============================================================================

const lines = rulesContent.split('\n');

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const lineNum = i + 1;
  const trimmed = line.trim();

  // Forbidden: "allow ... if true"
  if (/allow\s+.*\s+if\s+true\s*;?/.test(trimmed)) {
    error(`Found "allow ... if true" — use explicit conditions`, lineNum);
  }

  // Forbidden: bare "request.auth != null" as sole condition (except for self-owned user docs)
  if (/allow\s+(get|list|create|update|delete)\s*:\s*if\s*request\.auth\s*!==\s*null\s*;?/.test(trimmed)) {
    // Allow only in users/{uid} context for get
    const context = lines.slice(Math.max(0, i - 10), i).join('\n');
    if (!context.includes('match /users/{uid}')) {
      error(`Bare "request.auth != null" as full condition — use signedIn() helper`, lineNum);
    }
  }

  // Forbidden: "allow read, write" outside final deny
  if (/allow\s+read\s*,\s*write\s*:/.test(trimmed)) {
    // Check if it's the final catch-all
    const remaining = lines.slice(i + 1).join('\n');
    if (!remaining.includes('match /{document=**}')) {
      error(`Broad "allow read, write" found outside final catch-all deny`, lineNum);
    }
  }

  // Forbidden: "allow read" or "allow write" shortcuts (must use explicit operations)
  if (/allow\s+(read|write)\s*:/.test(trimmed)) {
    const remaining = lines.slice(i + 1).join('\n');
    if (!remaining.includes('match /{document=**}')) {
      error(`Use explicit operations (get, list, create, update, delete) instead of "read"/"write" shortcuts`, lineNum);
    }
  }
}

// ============================================================================
// 2. Check final catch-all deny exists and is correct
// ============================================================================

const finalDenyMatch = rulesContent.match(/match\s+\/\{document=\*\*\}\s*\{[\s\S]*?allow\s+get\s*,\s*list\s*,\s*create\s*,\s*update\s*,\s*delete\s*:\s*if\s+false\s*;[\s\S]*?\}/);
if (!finalDenyMatch) {
  error('Missing final catch-all deny: match /{document=**} { allow get, list, create, update, delete: if false; }');
} else {
  ok('Final catch-all deny present and correct');
}

// ============================================================================
// 3. Check all expected collections are covered
// ============================================================================

const expectedCollections = [
  'users',
  'workspaces',
  'members',
  'characters',
  'profileVersions',
  'series',
  'projects',
  'scenes',
  'assets',
  'jobs',
  'creditLedger',
  'auditLogs',
  'idempotency',
  'waitlist',
  'views',
  'stripeEvents',
  'moderationCases',
  'voices',
  'templates',
  'plans',
];

for (const coll of expectedCollections) {
  const pattern = new RegExp(`match\\s+\\/${coll}(\\/|\\s*\\{)`);
  if (!pattern.test(rulesContent)) {
    error(`Collection "${coll}" not found in rules — every collection the code accesses must have a match block`);
  } else {
    ok(`Collection "${coll}" has a match block`);
  }
}

// ============================================================================
// 4. Check collectionGroup for members
// ============================================================================

if (!rulesContent.includes('match /{path=**}/members/')) {
  error('Missing collectionGroup rule for members (needed for "my workspaces" queries)');
} else {
  ok('collectionGroup rule for members present');
}

// ============================================================================
// 5. Validate constants match limits.ts
// ============================================================================

// Extract constants from limits.ts (simple regex extraction)
function extractLimitsConstants(content: string): Record<string, string> {
  const constants: Record<string, string> = {};
  const regex = /export\s+const\s+(\w+)\s*=\s*([^;]+);/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    constants[match[1]] = match[2].trim();
  }
  return constants;
}

const limitsConstants = extractLimitsConstants(limitsContent);

// Map limits constants to rules functions
const constantMap: Record<string, string> = {
  'SCRIPT_MAX_CHARS': 'maxScriptChars',
  'NAME_MAX': 'maxNameChars',
  'TITLE_MAX': 'maxTitleChars',
  'SLUG_MAX': 'maxSlugChars',
  'SHORT_TEXT_MAX': 'maxShortTextChars',
  'LONG_TEXT_MAX': 'maxLongTextChars',
  'CHARACTER_DESC_MAX': 'maxCharacterDescChars',
  'SCENES_MAX': 'maxScenesPerProject',
  'SCENE_TEXT_MAX': 'maxSceneTextChars',
  'SCENE_DURATION_SEC_MIN': 'minSceneDurationSec',
  'SCENE_DURATION_SEC_MAX': 'maxSceneDurationSec',
  'EPISODE_DURATION_SEC_MAX': 'maxEpisodeDurationSec',
  'REFERENCE_ASSETS_MAX': 'maxRefAssetsPerChar',
  'EPISODE_CHARACTERS_MAX': 'maxCharsPerEpisode',
  'WORKSPACE_CHARACTERS_MAX': 'maxCharsPerWorkspace',
  'WORKSPACE_SERIES_MAX': 'maxSeriesPerWorkspace',
  'WORKSPACE_PROJECTS_MAX': 'maxProjectsPerWorkspace',
  'JOB_STEPS_MAX': 'maxJobSteps',
  'CREDITS_BALANCE_MAX': 'creditsBalanceMax',
  'JOB_CREDIT_RESERVE_MAX': 'jobCreditReserveMax',
  'TRIAL_CREDITS': 'trialCredits',
  'PAGE_SIZE_MIN': 'pageSizeMin',
  'PAGE_SIZE_MAX': 'pageSizeMax',
  'PAGE_SIZE_DEFAULT': 'pageSizeDefault',
  'CURSOR_MAX': 'cursorMax',
  'AUDIT_DIFF_MAX_BYTES': 'auditDiffMaxBytes',
  'IDEMPOTENCY_KEY_MAX': 'idempotencyKeyMax',
  'TRACE_ID_LENGTH': 'traceIdLength',
  'FLAGS_MAX_KEYS': 'flagsMaxKeys',
  'RECORD_MAX_KEYS': 'recordMaxKeys',
  'RECORD_KEY_MAX': 'recordKeyMax',
  'VOICE_SPEED_MIN': 'voiceSpeedMin',
  'VOICE_SPEED_MAX': 'voiceSpeedMax',
  'ORDER_KEY_MAX': 'orderKeyMax',
  'NEGATIVE_CONSTRAINT_MAX': 'negativeConstraintMax',
  'NEGATIVE_CONSTRAINTS_MAX': 'negativeConstraintsMax',
  'PROFILE_COLORS_MAX': 'profileColorsMax',
  'SCHEMA_VERSION_MIN': 'schemaVersionMin',
  'SCHEMA_VERSION_CURRENT': 'schemaVersionCurrent',
  'STRUCTURED_DESC_FIELD_MAX': 'structuredDescFieldMax',
};

for (const [limitsConst, rulesFunc] of Object.entries(constantMap)) {
  const limitsValue = limitsConstants[limitsConst];
  const rulesRegex = new RegExp(`function\\s+${rulesFunc}\\(\\)\\s*\\{\\s*return\\s+([^;]+)\\s*;\\s*\\}`);
  const rulesMatch = rulesContent.match(rulesRegex);
  if (rulesMatch) {
    const rulesValue = rulesMatch[1].trim();
    // Normalize for comparison (remove spaces, underscores in numbers)
    const normLimits = limitsValue.replace(/\s+/g, '').replace(/_/g, '');
    const normRules = rulesValue.replace(/\s+/g, '').replace(/_/g, '');
    if (normLimits !== normRules) {
      error(`Constant mismatch: ${limitsConst} (limits.ts) = ${limitsValue} but ${rulesFunc}() (rules) = ${rulesValue}`);
    } else {
      ok(`Constant matches: ${limitsConst} === ${rulesFunc}() = ${limitsValue}`);
    }
  } else {
    error(`Rules function ${rulesFunc}() not found for ${limitsConst}`);
  }
}

// Check plan-based constants (these are objects, so regex won't catch them - just verify they exist in source)
const planConstants = ['CONCURRENT_JOBS_BY_PLAN', 'MAX_RESOLUTION_BY_PLAN', 'MONTHLY_CREDITS_BY_PLAN'];
for (const pc of planConstants) {
  if (!limitsContent.includes(pc)) {
    warn(`limits.ts constant ${pc} not found in source`);
  } else {
    ok(`Plan constant ${pc} exists in limits.ts`);
  }
}

// ============================================================================
// 6. Check server-only fields are explicitly blocked
// ============================================================================

const serverOnlyPatterns = [
  'noServerFields',
  'server-only',
];

let foundServerOnlyCheck = false;
for (const pattern of serverOnlyPatterns) {
  if (rulesContent.includes(pattern)) {
    foundServerOnlyCheck = true;
    break;
  }
}
if (!foundServerOnlyCheck) {
  warn('No explicit server-only fields check found (noServerFields helper or similar)');
} else {
  ok('Server-only fields protection found');
}

// ============================================================================
// 7. Check LIVE collection comments
// ============================================================================

if (!rulesContent.includes('LIVE: Do not change without waitlist smoke test')) {
  warn('Missing LIVE collection warning comments for waitlist/views');
} else {
  ok('LIVE collection warnings present');
}

// ============================================================================
// 8. Count document accesses per rule path (rough estimate)
// ============================================================================

// This is a heuristic - count get()/exists() calls in each match block
const matchBlocks = rulesContent.split('match /').slice(1);
let maxAccesses = 0;
for (const block of matchBlocks) {
  const accesses = (block.match(/\b(get|exists)\(/g) || []).length;
  if (accesses > maxAccesses) maxAccesses = accesses;
}
if (maxAccesses > 3) {
  warn(`Maximum document accesses per rule path estimated at ${maxAccesses} (should be ≤ 3)`);
} else {
  ok(`Max document accesses per rule path: ${maxAccesses} (≤ 3 limit OK)`);
}

// ============================================================================
// SUMMARY
// ============================================================================

console.log('\n=== LINT SUMMARY ===');
console.log(`Errors: ${errors}`);
console.log(`Warnings: ${warnings}`);

if (errors > 0) {
  console.error('\n❌ LINT FAILED — fix errors above');
  process.exit(1);
} else if (warnings > 0) {
  console.warn('\n⚠️  LINT PASSED WITH WARNINGS');
  process.exit(0);
} else {
  console.log('\n✅ LINT PASSED — all checks OK');
  process.exit(0);
}