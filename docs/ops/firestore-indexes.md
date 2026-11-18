# Firestore Indexes — Operations Guide

## Overview

This document describes how Sameface manages Firestore indexes as code. The system ensures:

1. **Single source of truth** — `config/firestore-indexes.source.ts` defines all composite indexes and field overrides
2. **Query catalog** — `packages/shared/src/firestore/query-catalog.ts` declares every query the app runs
3. **Automated generation** — `scripts/gen-firestore-indexes.ts` produces `firestore.indexes.json` deterministically
4. **Validation** — `scripts/validate-firestore-indexes.ts` enforces quotas, coverage, and correctness
5. **Baseline protection** — `scripts/diff-live-indexes.ts` prevents accidental index deletion
6. **CI/CD** — `.github/workflows/firestore-indexes.yml` deploys to staging automatically, production only after manual approval

---

## How Indexes Work in This Repo

### The Pipeline

```
Query Catalog (query-catalog.ts)
       ↓
Index Source (firestore-indexes.source.ts)
       ↓
Generator (gen-firestore-indexes.ts)
       ↓
firestore.indexes.json (committed)
       ↓
Validator (validate-firestore-indexes.ts)
       ↓
CI: indexes:check + validate + check-query-catalog
       ↓
Deploy (staging auto, production manual)
```

### File Locations

| File | Purpose |
|------|---------|
| `config/firestore-indexes.source.ts` | Declarative index definitions (composite + field overrides) |
| `packages/shared/src/firestore/query-catalog.ts` | Every query the app runs, with required index reference |
| `scripts/gen-firestore-indexes.ts` | Generates `firestore.indexes.json` from source |
| `scripts/validate-firestore-indexes.ts` | Validates committed JSON (quotas, coverage, schema) |
| `scripts/check-query-catalog.ts` | Scans code for uncovered queries |
| `scripts/diff-live-indexes.ts` | Compares committed vs live indexes |
| `scripts/verify-queries-live.ts` | Runs catalog queries against live project |
| `firestore.indexes.json` | Committed file deployed by Firebase CLI |
| `config/indexes-allowed-deletions.json` | Explicit allow-list for index deletions |
| `config/firebase-projects.json` | Allow-list of project IDs for CI scripts |

---

## How to Add a Query

### 1. Add to Query Catalog

Edit `packages/shared/src/firestore/query-catalog.ts`:

```typescript
{
  id: 'my-new-query',                    // Stable slug — never change
  description: 'What this query does',
  scope: 'COLLECTION',                   // or 'COLLECTION_GROUP'
  collectionGroup: 'myCollection',       // Last segment of path
  filters: [
    { field: 'fieldName', op: '==', valueType: 'string' },
  ],
  orderBy: [
    { field: 'createdAt', direction: 'desc' },
  ],
  limit: 10,
  usedBy: [
    { file: 'apps/web/src/my/file.ts', line: 42 },
  ],
  requiredIndex: 'my-index-id',          // or 'none: single-field is enough'
  owner: 'my-team',
  isLiveWaitlist: false,
  isServerOnly: true,                    // Admin SDK bypasses rules
},
```

### 2. If Composite Index Needed, Add to Index Source

Edit `config/firestore-indexes.source.ts`:

```typescript
{
  id: 'my-index-id',
  collectionGroup: 'myCollection',
  queryScope: 'COLLECTION',
  fields: [
    { fieldPath: 'fieldName', order: 'ASCENDING' },  // equality first
    { fieldPath: 'createdAt', order: 'DESCENDING' }, // orderBy last
  ],
  reason: 'my-new-query: equality + orderBy',
  requiredByQueries: ['my-new-query'],
},
```

**Field Order Rules (Firestore):**
1. Equality filters (`==`, `in`, `array-contains`) — ASCENDING
2. Inequality filters (`<`, `>`, `>=`, `!=`, `not-in`) — only ONE allowed
3. `orderBy` fields — in query order

### 3. Generate and Check

```bash
# From repo root
npm run indexes:gen --write    # Generate firestore.indexes.json
npm run indexes:check          # Validate (quotas, coverage, schema)
npm run check-query-catalog    # Ensure all code queries are cataloged
```

### 4. Commit and PR

```bash
git add firestore.indexes.json config/firestore-indexes.source.ts packages/shared/src/firestore/query-catalog.ts
git commit -m "feat(index): add index for my-new-query"
git push
```

The CI will run validation, then auto-deploy to staging on merge to main.

---

## Reading the CI Summary

The GitHub Actions workflow produces a job summary with:

| Section | What to Look For |
|---------|------------------|
| **Indexes to Create** | New composite indexes being deployed |
| **Indexes Unchanged** | Existing indexes not modified |
| **Blocked Deletions** | Any index that would be deleted but isn't in allow-list |
| **Index States** | CREATING → READY (or ERROR) |
| **Query Verification** | All catalog queries passed read test |

---

## FAILED_PRECONDITION: What It Means & Fix Path

**Error:** `FAILED_PRECONDITION: The query requires an index. You can create it here: ...`

**Cause:** A query ran that needs a composite index that doesn't exist.

**Fix Path:**
1. Check if the query is in `query-catalog.ts`
2. If not, add it with `requiredIndex` pointing to the needed index
3. Add the composite index to `firestore-indexes.source.ts`
4. Run `npm run indexes:gen --write && npm run indexes:check`
4. Deploy to staging, verify, then promote to production

---

## Why the Emulator Doesn't Enforce Composite Indexes

The Firebase Emulator **does not enforce** composite index requirements — it allows all queries to succeed. This means:
- Local development won't catch missing indexes
- The CI `verify-queries-live.ts` script runs against real projects to catch this
- Always test on staging before promoting to production

---

## Baseline Diff: Why Deletions Are Blocked

When you deploy `firestore.indexes.json`, Firebase **deletes any index in the project that's not in your file**. This is dangerous because:
- Deleting an index on large data is slow to rebuild
- Queries depending on it will fail with `FAILED_PRECONDITION`

**Protection:** `scripts/diff-live-indexes.ts` compares committed vs live indexes and **blocks deploy if any index would be deleted** unless it's explicitly in `config/indexes-allowed-deletions.json` with:
- `id` (normalized index key)
- `reason`
- `approver`
- `date`

---

## Staging → Production Release Procedure

### Staging (Automatic on merge to main)
1. CI validates → passes
2. Fresh export of live staging indexes
3. Diff against live → fails if unapproved deletions
4. `firebase deploy --only firestore:indexes --project sameface-staging`
5. Poll for `READY` state (max 10 min)
6. Run `verify-queries-live.ts` against staging
7. Artifact uploaded: `staging-deploy-summary`

### Production (Manual only)
1. **Workflow dispatch** with input `confirm: "sameface-production"`
2. CI verifies same commit succeeded on staging within 7 days
3. Fresh export of live production indexes
4. Diff → fails if unapproved deletions
5. Deploy to production
6. Poll for `READY`
7. Run `verify-queries-live.ts --live-only` (waitlist queries only)
8. Artifact uploaded: `production-deploy-summary`

---

## Rollback Procedure

If an index deploy breaks production:

1. **Revert the commit** that changed `firestore.indexes.json`
   ```bash
   git revert <commit-hash>
   git push
   ```
2. CI will re-deploy the previous index configuration
3. **Wait for indexes to rebuild** — deleted indexes take time to rebuild (can be hours on large data)

**Why not just re-deploy the old JSON?** Firebase doesn't support "undo" — you must re-create deleted indexes, which means waiting for the build.

---

## Stuck Indexes: What to Do

| State | Action |
|-------|--------|
| `CREATING` > 30 min | Wait longer (can take hours on TB-scale data) |
| `ERROR` | Check Firebase Console for error details; often a quota or field size issue |
| `NEEDS_REPAIR` | Run `gcloud firestore indexes update` manually |

**If stuck for hours:** Contact Firebase support or check [known issues](https://cloud.google.com/firestore/docs/indexing-overview#index-build-errors).

---

## Cost Notes

| Cost Factor | Details |
|-------------|---------|
| **Storage** | Each composite index stores a copy of the indexed fields |
| **Write cost** | Every document write updates all matching composite indexes |
| **Field exemptions** | Disabling indexing on large text fields saves storage + write cost |
| **Estimated** | ~1-5% of document size per composite index |

**Use field exemptions** for:
- Large text (`script`, `description`, `text` > 1KB)
- PII fields never queried (`stripeCustomerId`, `storageKey`)
- Complex maps never filtered (`voiceSettings`, `steps`)

---

## Documented Limits (firebase-tools 15.36.0)

| Limit | Value | Source |
|-------|-------|--------|
| Max composite indexes per project | 200 | [Firestore Quotas](https://cloud.google.com/firestore/quotas) |
| Max single-field overrides | 200 | [Firestore Quotas](https://cloud.google.com/firestore/quotas) |
| Max fields per composite index | 1 | [Index limits](https://cloud.google.com/firestore/docs/indexing-overview#index_limits) |
| Inequality filters per query | 1 | [Query limits](https://cloud.google.com/firestore/docs/query-data/queries#query_limitations) |

---

## Placeholders You Must Fill

| File | Placeholder | Where to Get |
|------|-------------|--------------|
| `config/firebase-projects.json` | `sameface-staging`, `sameface-production` | Your Firebase project IDs |
| GitHub Environment Variables | `STAGING_PROJECT_ID`, `PRODUCTION_PROJECT_ID` | GitHub repo Settings → Environments |
| GitHub Environment Variables | `WIF_PROVIDER_STAGING`, `WIF_SERVICE_ACCOUNT_STAGING` | GCP Workload Identity setup |
| GitHub Environment Variables | `WIF_PROVIDER_PRODUCTION`, `WIF_SERVICE_ACCOUNT_PRODUCTION` | GCP Workload Identity setup |
| GitHub Environment | `staging`, `production` with required reviewers | GitHub repo Settings → Environments |

---

## PR Template Checklist Item

Add to your PR template:

```markdown
- [ ] New or changed Firestore query? Updated the query catalog and indexes.
  - [ ] Added entry to `packages/shared/src/firestore/query-catalog.ts`
  - [ ] Added composite index to `config/firestore-indexes.source.ts` (if needed)
  - [ ] Ran `npm run indexes:gen --write && npm run indexes:check && npm run check-query-catalog`
  - [ ] Verified locally or on staging
```

---

## Quick Reference Commands

```bash
# Generate & validate
npm run indexes:gen --write
npm run indexes:check

# Check query coverage
npm run check-query-catalog

# Diff against live (requires live export)
npm run indexes:diff -- --live live-indexes.json

# Import baseline (first run only)
npm run indexes:import-baseline --baseline firestore.indexes.baseline-from-console.json

# Verify queries against live project
npx tsx scripts/verify-queries-live.ts --project sameface-staging

# Dry-run verification
npx tsx scripts/verify-queries-live.ts --project sameface-staging --dry-run
```