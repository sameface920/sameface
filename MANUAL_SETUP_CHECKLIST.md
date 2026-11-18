# Manual Setup Checklist — Firestore Indexes CI/CD

> **Save this file** — it contains every manual step you need to do. Check off each item as you complete it.

---

## 📋 Prerequisites

- [ ] Firebase project created (staging + production)
- [ ] GitHub repo connected to Firebase
- [ ] `gcloud` CLI installed and authenticated
- [ ] GitHub repo admin access

---

## 1️⃣ Create Service Accounts

### Staging
```bash
gcloud config set project sameface-staging

gcloud iam service-accounts create firestore-index-deployer-staging \
  --description="Deploys Firestore indexes to staging via GitHub Actions" \
  --display-name="Firestore Index Deployer (Staging)"

# Grant minimum roles
gcloud projects add-iam-policy-binding sameface-staging \
  --member="serviceAccount:firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com" \
  --role="roles/datastore.indexAdmin"

gcloud projects add-iam-policy-binding sameface-staging \
  --member="serviceAccount:firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com" \
  --role="roles/serviceusage.serviceUsageConsumer"
```

### Production
```bash
gcloud config set project sameface-production

gcloud iam service-accounts create firestore-index-deployer-production \
  --description="Deploys Firestore indexes to production via GitHub Actions" \
  --display-name="Firestore Index Deployer (Production)"

gcloud projects add-iam-policy-binding sameface-production \
  --member="serviceAccount:firestore-index-deployer-production@sameface-production.iam.gserviceaccount.com" \
  --role="roles/datastore.indexAdmin"

gcloud projects add-iam-policy-binding sameface-production \
  --member="serviceAccount:firestore-index-deployer-production@sameface-production.iam.gserviceaccount.com" \
  --role="roles/serviceusage.serviceUsageConsumer"
```

### Verify Roles
```bash
gcloud projects get-iam-policy sameface-staging \
  --flatten="bindings[].members" \
  --filter="bindings.members:firestore-index-deployer-staging" \
  --format="table(bindings.role)"

gcloud projects get-iam-policy sameface-production \
  --flatten="bindings[].members" \
  --filter="bindings.members:firestore-index-deployer-production" \
  --format="table(bindings.role)"
```

**Expected roles for each:**
- `roles/datastore.indexAdmin`
- `roles/serviceusage.serviceUsageConsumer`

---

## 2️⃣ Create Workload Identity Pools & Providers

### Staging
```bash
# Create pool
gcloud iam workload-identity-pools create github-actions-pool-staging \
  --location="global" \
  --description="GitHub Actions pool for staging" \
  --display-name="GitHub Actions (Staging)" \
  --project=sameface-staging

# Create provider (restrict to YOUR repository)
gcloud iam workload-identity-pools providers create-oidc github-provider-staging \
  --location="global" \
  --workload-identity-pool="github-actions-pool-staging" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner" \
  --attribute-condition="assertion.repository_owner == 'sameface920' && assertion.repository == 'sameface920/sameface'" \
  --project=sameface-staging

# Allow pool to impersonate service account
gcloud iam service-accounts add-iam-policy-binding \
  firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/$(gcloud projects describe sameface-staging --format='value(projectNumber)')/locations/global/workloadIdentityPools/github-actions-pool-staging/attribute.repository/sameface920/sameface" \
  --project=sameface-staging
```

### Production (stricter condition)
```bash
gcloud iam workload-identity-pools create github-actions-pool-production \
  --location="global" \
  --description="GitHub Actions pool for production" \
  --display-name="GitHub Actions (Production)" \
  --project=sameface-production

gcloud iam workload-identity-pools providers create-oidc github-provider-production \
  --location="global" \
  --workload-identity-pool="github-actions-pool-production" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner,attribute.environment=assertion.environment" \
  --attribute-condition="assertion.repository_owner == 'sameface920' && assertion.repository == 'sameface920/sameface' && assertion.environment == 'production'" \
  --project=sameface-production

gcloud iam service-accounts add-iam-policy-binding \
  firestore-index-deployer-production@sameface-production.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/$(gcloud projects describe sameface-production --format='value(projectNumber)')/locations/global/workloadIdentityPools/github-actions-pool-production/attribute.repository/sameface920/sameface/attribute.environment/production" \
  --project=sameface-production
```

---

## 3️⃣ Get WIF Provider & Service Account Strings

### Staging
```bash
WIF_PROVIDER_STAGING=$(gcloud iam workload-identity-pools providers describe github-provider-staging \
  --location="global" \
  --workload-identity-pool="github-actions-pool-staging" \
  --format="value(name)" \
  --project=sameface-staging)

WIF_SERVICE_ACCOUNT_STAGING="firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com"

echo "WIF_PROVIDER_STAGING=$WIF_PROVIDER_STAGING"
echo "WIF_SERVICE_ACCOUNT_STAGING=$WIF_SERVICE_ACCOUNT_STAGING"
```

### Production
```bash
WIF_PROVIDER_PRODUCTION=$(gcloud iam workload-identity-pools providers describe github-provider-production \
  --location="global" \
  --workload-identity-pool="github-actions-pool-production" \
  --format="value(name)" \
  --project=sameface-production)

WIF_SERVICE_ACCOUNT_PRODUCTION="firestore-index-deployer-production@sameface-production.iam.gserviceaccount.com"

echo "WIF_PROVIDER_PRODUCTION=$WIF_PROVIDER_PRODUCTION"
echo "WIF_SERVICE_ACCOUNT_PRODUCTION=$WIF_SERVICE_ACCOUNT_PRODUCTION"
```

**Save these 4 values** — you'll need them in GitHub.

---

## 4️⃣ Configure GitHub Environments & Variables

### In GitHub Repository Settings → Environments

1. **Create `staging` environment:**
   - No required reviewers (auto-deploy on main)
   - Environment variables:
     - `STAGING_PROJECT_ID` = `sameface-staging`
     - `WIF_PROVIDER_STAGING` = (from step 3)
     - `WIF_SERVICE_ACCOUNT_STAGING` = (from step 3)

2. **Create `production` environment:**
   - **Required reviewers:** Add yourself/team
   - **Wait timer:** 5 minutes (optional)
   - Environment variables:
     - `PRODUCTION_PROJECT_ID` = `sameface-production`
     - `WIF_PROVIDER_PRODUCTION` = (from step 3)
     - `WIF_SERVICE_ACCOUNT_PRODUCTION` = (from step 3)

---

## 5️⃣ Export Baseline Indexes (First Deploy Only)

```bash
# Run from repo root
firebase firestore:indexes list --project sameface-staging --format=json > firestore.indexes.baseline-from-console.json

# Also do for production
firebase firestore:indexes list --project sameface-production --format=json > firestore.indexes.baseline-production.json
```

**Commit these files** — they protect against accidental deletions.

---

## 6️⃣ Run Baseline Import (Generates Legacy Report)

```bash
cd ~/OneDrive/Desktop/STARTUP
npm run indexes:import-baseline --baseline firestore.indexes.baseline-from-console.json
```

Review the output — it shows:
- Legacy indexes (no catalog query uses them) → keep with reason "legacy, verify before removing"
- Catalog queries lacking an index → add to source

---

## 7️⃣ First Deploy Test

```bash
# 1. Generate indexes
npm run indexes:gen --write

# 2. Validate locally
npm run indexes:check

# 3. Check query coverage
npm run check-query-catalog

# 4. Push to trigger staging deploy
git add -A
git commit -m "feat(index): add Firestore indexes CI/CD"
git push origin main
```

Watch GitHub Actions → **Firestore Indexes** workflow → **deploy-staging** job.

---

## 8️⃣ Verify Staging

After staging deploy completes:

1. Check Firestore Console → Indexes → All 5 composite indexes show **READY**
2. Run query verification:
   ```bash
   npx tsx scripts/verify-queries-live.ts --project sameface-staging
   ```
3. All queries should pass ✅

---

## 9️⃣ Deploy to Production

1. Go to GitHub Actions → **Firestore Indexes** workflow
2. Click **Run workflow** → select `production` environment
3. Input: `confirm = "sameface-production"` (exact match)
4. Wait for deploy → verify queries:
   ```bash
   npx tsx scripts/verify-queries-live.ts --project sameface-production --live-only
   ```

---

## 🔄 Rotation & Revocation (When Needed)

### Rotate Service Account
```bash
# Create new SA
gcloud iam service-accounts create firestore-index-deployer-staging-v2 --project=sameface-staging

# Grant same roles
gcloud projects add-iam-policy-binding sameface-staging \
  --member="serviceAccount:firestore-index-deployer-staging-v2@sameface-staging.iam.gserviceaccount.com" \
  --role="roles/datastore.indexAdmin"

# Update WIF binding
gcloud iam service-accounts add-iam-policy-binding \
  firestore-index-deployer-staging-v2@sameface-staging.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/.../attribute.repository/sameface920/sameface" \
  --project=sameface-staging

# Update GitHub env var: WIF_SERVICE_ACCOUNT_STAGING = new email

# Disable old SA
gcloud iam service-accounts disable firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com --project=sameface-staging
```

### Emergency Revoke
```bash
# Disable immediately
gcloud iam service-accounts disable firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com --project=sameface-staging

# Or remove WIF binding
gcloud iam service-accounts remove-iam-policy-binding \
  firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/.../attribute.repository/sameface920/sameface" \
  --project=sameface-staging
```

---

## ✅ Final Verification Checklist

- [ ] Staging SA created with `datastore.indexAdmin` + `serviceusage.serviceUsageConsumer`
- [ ] Production SA created with same roles
- [ ] Staging WIF pool created with repo restriction
- [ ] Production WIF pool created with repo + `environment == production` restriction
- [ ] Both pools can impersonate their SAs
- [ ] GitHub `staging` env created (no reviewers)
- [ ] GitHub `production` env created (reviewers + wait timer)
- [ ] All 6 env vars set in GitHub
- [ ] Baseline exported and committed
- [ ] First staging deploy succeeds
- [ ] Staging query verification passes
- [ ] Production workflow dispatch works
- [ ] Rollback procedure documented and tested

---

## 📁 File Locations

| File | Purpose |
|------|---------|
| `config/firestore-indexes.source.ts` | Declarative index definitions |
| `packages/shared/src/firestore/query-catalog.ts` | Query catalog (6 entries) |
| `scripts/gen-firestore-indexes.ts` | Generator |
| `scripts/validate-firestore-indexes.ts` | Validator |
| `scripts/diff-live-indexes.ts` | Diff tool |
| `scripts/import-baseline-indexes.ts` | Baseline import |
| `scripts/check-query-catalog.ts` | Query guard |
| `.github/workflows/firestore-indexes.yml` | CI/CD workflow |
| `docs/ops/firestore-indexes.md` | Operations guide |
| `docs/ops/firestore-indexes-ci-setup.md` | This file (manual setup) |

---

## 🚨 Emergency Contacts

| Role | Contact |
|------|---------|
| Firebase Project Owner | [Name/Email] |
| On-call Engineer | [Name/Phone] |
| Security Team | [Email] |

---

**Last Updated:** 2025-11-17  
**Next Review:** Before each production deploy