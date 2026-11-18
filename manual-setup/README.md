# Manual Setup Folder — Sameface Audit & Firestore Indexes

> **All manual steps in one place.** Complete these steps before running CI/CD or deploying.

---

## 📁 Folder Contents

| File | Purpose | When to Use |
|------|---------|-------------|
| `MANUAL_SETUP_CHECKLIST.md` | **Primary checklist** — step-by-step manual setup | Start here |
| `audit.md` | Complete audit log system design (18 sections) | Reference for implementation |
| `rules-release.md` | Staged release procedure for Firestore rules | Before deploying rules |
| `rules.md` | Firestore security rules documentation | Reference |
| `firestore-indexes-ci-setup.md` | Step-by-step CI/CD setup (WIF, service accounts, GitHub envs) | **Do this first** |
| `firestore-indexes.md` | Operations guide for indexes | Ongoing operations |
| `rules.md` | Security rules reference | Reference |
| `rules-release.md` | Release procedure | Before deploying rules |
| `rules-tests.md` | Rules test documentation | Reference |

---

## 🚀 Quick Start

### 1. First: Set Up CI/CD Infrastructure
Follow **`firestore-indexes-ci-setup.md`** completely:
- Create service accounts (staging + production)
- Grant `datastore.indexAdmin` + `serviceusage.serviceUsageConsumer`
- Create Workload Identity Pools (staging + production)
- Create WIF providers (repo-scoped, production = environment=production)
- Bind service accounts to pools
- Set GitHub environment variables (6 total)

### 2. Export Baseline Indexes (Before First Deploy)
```bash
# From repo root
firebase firestore:indexes list --project sameface-staging --format=json > firestore.indexes.baseline-from-console.json
firebase firestore:indexes list --project sameface-production --format=json > firestore.indexes.baseline-production.json
```

### 3. Run Baseline Import (Generates Legacy Report)
```bash
cd ~/OneDrive/Desktop/STARTUP
npm run indexes:import-baseline --baseline firestore.indexes.baseline-from-console.json
```

### 4. First Deploy to Staging
```bash
npm run indexes:gen --write
npm run indexes:check
npm run check-query-catalog
git add -A
git commit -m "feat(index): add Firestore indexes CI/CD"
git push origin main
```

Watch GitHub Actions → **Firestore Indexes** workflow → **deploy-staging** job.

### 5. Verify Staging
After staging deploy completes:
1. Check Firestore Console → Indexes → All indexes show **READY**
2. Run query verification:
   ```bash
   npx tsx scripts/verify-queries-live.ts --project sameface-staging
   ```

### 5. Deploy to Production (Manual)
1. Go to GitHub Actions → **Firestore Indexes** workflow
2. Click **Run workflow** → select `production` environment
3. Input: `confirm = "sameface-production"` (exact match)
4. Wait for deploy → verify queries:
   ```bash
   npx tsx scripts/verify-queries-live.ts --project sameface-production --live-only
   ```

---

## 🔧 Local Development Commands

```bash
# Generate indexes from source
npm run indexes:gen --write

# Validate indexes (schema, quotas, coverage)
npm run indexes:check

# Check query catalog coverage
npm run check-query-catalog

# Run all index tests
npm run test:indexes

# Generate index diff vs live
npm run indexes:diff -- --live live-indexes.json --allow-list config/indexes-allowed-deletions.json

# Import baseline (first run only)
npm run indexes:import-baseline --baseline firestore.indexes.baseline-from-console.json

# Verify queries against live project
npx tsx scripts/verify-queries-live.ts --project sameface-staging

# Run all index tests
npm run test:indexes
```

---

## 📋 Key Files Reference

| File | Purpose |
|------|---------|
| `config/firestore-indexes.source.ts` | Declarative index definitions (source of truth) |
| `firestore.indexes.json` | Generated file (committed) |
| `packages/shared/src/firestore/query-catalog.ts` | Query catalog (6 production queries) |
| `config/indexes-allowed-deletions.json` | Allow-list for index deletions |
| `config/firebase-projects.json` | Project allow-list for CI scripts |
| `scripts/gen-firestore-indexes.ts` | Generator |
| `scripts/validate-firestore-indexes.ts` | Validator |
| `scripts/check-query-catalog.ts` | Query guard |
| `scripts/diff-live-indexes.ts` | Live index diff |
| `scripts/import-baseline-indexes.ts` | Baseline import |

---

## ⚠️ Important Notes

| Item | Detail |
|------|--------|
| **No Java?** | Install Java 17+ for emulator tests |
| **No baseline?** | Export from Firebase Console before first deploy |
| **Waitlist rules** | Main app DENIES client access; waitlist-validator has own rules |
| **Index deletions** | Must be in `config/indexes-allowed-deletions.json` with approver/date |
| **Production deploy** | Manual workflow_dispatch only, requires typed confirmation |

---

## 📞 Emergency Contacts

| Role | Contact |
|------|---------|
| Firebase Project Owner | [Name/Email] |
| On-call Engineer | [Name/Phone] |
| Security Team | [Email] |

---

## 📝 Quick Commands Cheat Sheet

```bash
# Full local validation
npm run check:rules          # lint + gen + validate

# Generate & validate indexes
npm run indexes:gen --write && npm run indexes:check

# Check query coverage
npm run check-query-catalog

# Diff against live (staging)
npx tsx scripts/diff-live-indexes.ts --live live-staging-indexes.json --allow-list config/indexes-allowed-deletions.json

# Verify queries live
npx tsx scripts/verify-queries-live.ts --project sameface-staging

# Import baseline (first run)
npx tsx scripts/import-baseline-indexes.ts --baseline firestore.indexes.baseline-from-console.json

# Export live indexes
firebase firestore:indexes list --project sameface-staging --format=json > live-staging-indexes.json

# Run all tests
npm run test:indexes
```

---

**Last Updated:** 2025-11-17  
**Next Review:** Before each production deploy