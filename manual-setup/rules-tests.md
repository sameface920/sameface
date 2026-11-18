# Firestore Rules Test Suite — Developer Guide

## Overview

This directory contains a comprehensive, data-driven test suite for the Sameface Firestore security rules (`apps/web/firestore.rules`). The suite is centered on **cross-tenant isolation** — proving that users from one workspace can never access another workspace's data.

## Test Structure

```
apps/web/tests/rules/
├── fixtures/
│   ├── actors.ts        # Actor definitions, auth contexts, path builders
│   └── seed.ts          # Deterministic seed data (2 tenants + deleted)
├── builders/
│   └── valid-doc.ts     # Schema-valid document builders
├── matrix/
│   └── access-matrix.ts # Declarative access matrix (source of truth)
├── scripts/
│   ├── mutate-rules.ts  # Mutation testing
│   └── lint-rules-tests.ts # Static test code checks
├── regressions/         # Permanent regression tests from fuzzing
├── cross-tenant.test.ts         # Core cross-tenant isolation tests
├── server-only-fields.test.ts   # Server-only field blocking tests
├── client-writable-fields.test.ts # Client-writable field validation tests
├── immutable-fields.test.ts     # Immutable fields, timestamps, roles, validation
├── waitlist-live.test.ts        # Live waitlist collection tests
└── package.json         # Test scripts (in packages/shared)
```

## Running the Tests

### Prerequisites

1. **Java 17+** (required for Firebase emulator)
2. **Firebase CLI** (`npm install -g firebase-tools`)
3. **Project dependencies** (`npm ci` from repo root)

### Quick Start

```bash
# From packages/shared directory
cd packages/shared
npm run check:rules
```

This runs:
1. `gen:rules-fields` — regenerates JSON from meta registries
2. `lint:rules` — validates constants, patterns, coverage
3. `test:rules` — starts emulator, runs full test suite

### Individual Test Commands

```bash
# Full suite with emulator
npm run test:rules

# Unit tests only (requires running emulator on port 8080)
npm run test:rules:vitest

# Specific test files
npx vitest run apps/web/tests/rules/cross-tenant.test.ts
npx vitest run apps/web/tests/rules/server-only-fields.test.ts
npx vitest run apps/web/tests/rules/client-writable-fields.test.ts
npx vitest run apps/web/tests/rules/immutable-fields.test.ts
npx vitest run apps/web/tests/rules/waitlist-live.test.ts

# Mutation testing (slow - 5+ minutes)
npx tsx apps/web/tests/rules/scripts/mutate-rules.ts

# Lint test code
npx tsx apps/web/tests/rules/scripts/lint-rules-tests.ts
```

## Key Concepts

### Actors and Positive Controls

The test suite uses **15 actors** across two tenants (A and B) plus special actors:

| Actor | Tenant A | Tenant B | Description |
|-------|----------|----------|-------------|
| `A-owner` | owner | none | Owner of tenant A |
| `A-admin` | admin | none | Admin of tenant A |
| `A-editor` | editor | none | Editor of tenant A |
| `A-viewer` | viewer | none | Viewer of tenant A |
| `A-removed` | removed | none | Removed from A |
| `A-invited` | invited | none | Invited to A (not active) |
| `B-owner` | none | owner | Owner of tenant B |
| `B-admin` | none | admin | Admin of tenant B |
| `B-editor` | none | editor | Editor of tenant B |
| `B-viewer` | none | viewer | Viewer of tenant B |
| `multi` | owner | viewer | Cross-tenant actor |
| `multi2` | removed | editor | Cross-tenant actor |
| `no-workspace` | none | none | Signed in, no workspace |
| `deleted-user` | none | none | User has deletedAt |
| `impersonator` | none | none | Fake custom claims |
| `unauth` | — | — | Unauthenticated |

**CRITICAL: Positive Control Pattern**

Every deny assertion uses `expectDenied()` which:
1. FIRST runs the same operation as a legitimate control actor (proves it CAN succeed)
2. THEN asserts the tested actor is DENIED

This proves the denial is caused by the actor's tenant/role, not a test bug.

```typescript
await expectDenied(
  'A-editor create character in B',
  'A-editor',                    // Attacker
  () => col('A-editor', 'workspaces/ws-B/characters').add(validCharacter()),
  'B-editor',                    // Control actor
  () => col('B-editor', 'workspaces/ws-B/characters').add(validCharacter())
);
```

### Path Builders (Never Hand-Type Paths)

All Firestore paths are built via helpers in `fixtures/actors.ts`:

```typescript
wsPath('ws-A')                                    // workspaces/ws-A
memberPath('ws-A', 'A-editor')                    // workspaces/ws-A/members/uid-A-editor
characterPath('ws-B', 'char-B-1')                 // workspaces/ws-B/characters/char-B-1
projectPath('ws-A', 'proj-A-1')                   // workspaces/ws-A/projects/proj-A-1
scenePath('ws-A', 'proj-A-1', 'scene-A-1')        // workspaces/ws-A/projects/proj-A-1/scenes/scene-A-1
assetPath('asset-A-1')                            // assets/asset-A-1
creditLedgerPath('ledger-A-1')                    // creditLedger/ledger-A-1
```

### Access Matrix (Single Source of Truth)

The matrix in `matrix/access-matrix.ts` declaratively defines expected access for every (collection, operation, actor) combination. It generates:
- Test cases (one per cell)
- `docs/security/rules-matrix.md` (documentation)
- Drift guards (fails if rules have paths not in matrix, or matrix has paths not in rules)

```typescript
{
  collection: 'workspaces/{ws}/characters/{charId}',
  description: 'Characters - viewer+ read, editor+ create/update, admin delete',
  operations: {
    get: allowActiveMembersOf('A'),
    list: allowActiveMembersOf('A'),
    create: allowEditorsOf('A'),
    update: allowEditorsOf('A'),
    delete: allowAdminsOf('A'),
  },
}
```

### Document Builders

`builders/valid-doc.ts` provides schema-valid create payloads for every entity. Tests validate builders against shared Zod schemas to prevent drift.

```typescript
const payload = validCharacter({
  workspaceId: TENANT.A,
  createdBy: UID['A-owner'],
});
await col('A-owner', 'workspaces/ws-A/characters').add(payload);
```

## Adding a New Collection

To add rules for a new collection, you must update **all** of these:

1. **Rules file** (`apps/web/firestore.rules`): Add match block with explicit operations
2. **Meta registries** (`packages/shared/src/meta/`):
   - `server-only-fields.ts` — add entity to `SERVER_ONLY_FIELDS`
   - `client-writable-fields.ts` — add entity to `CLIENT_WRITABLE_FIELDS`
   - `pii.ts` — add entity to `PII_FIELDS`
3. **Limits** (`packages/shared/src/limits.ts`): Add any new numeric constants
4. **Seed data** (`fixtures/seed.ts`): Add test documents
5. **Builders** (`builders/valid-doc.ts`): Add `validEntity()` function
6. **Access matrix** (`matrix/access-matrix.ts`): Add row with all actors × operations
7. **Actors** (`fixtures/actors.ts`): Add path builder helper
8. **Run** `npm run gen:rules-fields` to regenerate JSON
9. **Run** `npm run check:rules` — must pass

## Mutation Testing

The mutation tester (`scripts/mutate-rules.ts`) creates mutants by applying operators to the rules and runs the test suite against each. A mutant is **killed** if any test fails.

**Operators include:**
- Replace `isActiveMember()`, `canRead()`, `canEdit()`, `isAdminOf()` with `true`/`false`
- Flip `&&` ↔ `||`, `==` ↔ `!=`
- Delete `status == 'active'` check, `workspaceActive()` check
- Delete `hasOnly()` restrictions, widen `hasOnly` lists
- Remove `createdAt == request.time` check
- Delete entire `allow` statements
- Swap role names (editor ↔ viewer)
- Drop size limits
- Replace `request.auth.uid` with `request.auth != null`

**To run:**
```bash
npx tsx apps/web/tests/rules/scripts/mutate-rules.ts
```

**Report:** `docs/security/mutation-report.md`

**Goal:** 100% mutation score (all mutants killed or explained as equivalent).

## Fuzzing & Property Tests

The suite uses `fast-check` for property-based testing:

1. **Cross-tenant denial property**: Random attacker + random path in other tenant + random operation → always DENY
2. **Server-only field property**: Random mutation of valid payload touching server-only field → DENY
3. **Membership change property**: Random sequence of membership changes → access matches current state

Counterexamples are saved as permanent regression tests under `regressions/`.

## Live Collections (Waitlist)

The `waitlist` and `views` collections are used by the `waitlist-validator` app with its **own rules file**. The main app's rules deny all client access (Admin SDK only).

Tests in `waitlist-live.test.ts` verify:
- Exact payload from `waitlist-validator/src/lib/firestore.ts` is DENIED in main app
- Extra fields, oversized, wrong types, missing required → DENIED
- If `firestore.rules.baseline-from-console.txt` exists, behavior is compared

## CI Integration

`.github/workflows/firestore-rules.yml` runs:
1. **On every push/PR**: Lint + unit tests with emulator
2. **On main/schedule**: Mutation testing (slow, runs separately)
3. **Artifacts uploaded**: Coverage, matrix, cross-tenant report, mutation report

## Reports Generated

| Report | Location | Purpose |
|--------|----------|---------|
| Access Matrix | `docs/security/rules-matrix.md` | Human-readable matrix |
| Cross-Tenant Report | `docs/security/cross-tenant-report.md` | Attack summary |
| Waitlist Comparison | `docs/security/waitlist-comparison.md` | Baseline vs current |
| Mutation Report | `docs/security/mutation-report.md` | Surviving mutants |
| Rules Coverage | `docs/security/rules-coverage.html` | Line coverage |

## Determinism

- All tests use fixed seeds (no randomness without printed seed)
- Suite must pass **3 times in a row** to be considered stable
- No sleeps, no real time, no flakiness

## Handling FINDINGS

If a test exposes a rules bug:
1. **Mark the test as FINDING** (keep it failing, do not skip)
2. **Write proposed fix** as unified diff in `docs/security/rules-findings.md`
3. **List failing tests** clearly in the report
4. Tests only run green after you apply the fix

Example finding entry:
```markdown
## FINDING-001: Cross-tenant read leak on creditLedger

**Severity:** CRITICAL
**Test:** `cross-tenant.test.ts` → `A-editor get creditLedger in B`
**Current Behavior:** ALLOWED (should be DENY)
**Proposed Fix:**
```diff
- allow get: if signedIn() && resource.data.workspaceId != null && isAdminOf(resource.data.workspaceId);
+ allow get: if signedIn() && resource.data.workspaceId != null && isAdminOf(resource.data.workspaceId) && request.auth.uid == resource.data.workspaceId;
```
```