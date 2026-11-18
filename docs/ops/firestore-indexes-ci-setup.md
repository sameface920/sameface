# Firestore Indexes CI Setup — Manual Steps

> **This document contains commands for YOU to run manually. Do not execute them automatically.**
> Review each command before running. They require access to:
> - Firebase Console (project owner)
> - Google Cloud Console (project owner)
> - GitHub Repository Settings (admin)

---

## Prerequisites

- Firebase project IDs for staging and production
- GitHub repository admin access
- Google Cloud project owner role

---

## 1. Create Service Accounts (Per Environment)

### Staging
```bash
# Run in Google Cloud Shell or local with gcloud auth
gcloud config set project sameface-staging

# Create service account
gcloud iam service-accounts create firestore-index-deployer-staging \
  --description="Deploys Firestore indexes to staging via GitHub Actions" \
  --display-name="Firestore Index Deployer (Staging)"

# Grant minimum roles for Firestore index deployment
gcloud projects add-iam-policy-binding sameface-staging \
  --member="serviceAccount:firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com" \
  --role="roles/datastore.indexAdmin"

# Also need service usage for Firebase CLI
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

**Verify roles granted:**
```bash
gcloud projects get-iam-policy sameface-staging \
  --flatten="bindings[].members" \
  --filter="bindings.members:firestore-index-deployer-staging" \
  --format="table(bindings.role)"
```

---

## 2. Create Workload Identity Pool & Provider (GitHub Actions)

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

# Allow the pool to impersonate the service account
gcloud iam service-accounts add-iam-policy-binding \
  firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/$(gcloud projects describe sameface-staging --format='value(projectNumber)')/locations/global/workloadIdentityPools/github-actions-pool-staging/attribute.repository/sameface920/sameface" \
  --project=sameface-staging
```

### Production (with stricter condition)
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

## 3. Get WIF Provider & Service Account Strings

### Staging
```bash
# Get provider resource name
WIF_PROVIDER_STAGING=$(gcloud iam workload-identity-pools providers describe github-provider-staging \
  --location="global" \
  --workload-identity-pool="github-actions-pool-staging" \
  --format="value(name)" \
  --project=sameface-staging)

# Get service account email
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

---

## 4. Configure GitHub Environments & Variables

### In GitHub Repository Settings

1. **Go to Settings → Environments**
2. Create **`staging`** environment:
   - No required reviewers (auto-deploy on main)
   - Environment secrets/variables:
     - `STAGING_PROJECT_ID` = `sameface-staging`
     - `WIF_PROVIDER_STAGING` = (output from step 3)
     - `WIF_SERVICE_ACCOUNT_STAGING` = (output from step 3)

3. Create **`production`** environment:
   - **Required reviewers**: Add yourself/team
   - **Wait timer**: 5 minutes (optional)
   - Environment secrets/variables:
     - `PRODUCTION_PROJECT_ID` = `sameface-production`
     - `WIF_PROVIDER_PRODUCTION` = (output from step 3)
     - `WIF_SERVICE_ACCOUNT_PRODUCTION` = (output from step 3)

---

## 5. Verify Setup with Dry-Run

### Test Staging Deployment (Dry-Run)
```bash
# In your repo root
git checkout main

# Manually trigger the workflow with dry-run
# The workflow has --dry-run logic in verify-queries-live.ts
# For actual deploy test, you can run:

cd ~/sameface
npm run indexes:gen --write
npm run indexes:check

# Export live staging indexes
firebase firestore:indexes list --project sameface-staging --format=json > live-staging.json

# Diff
npm run indexes:diff -- --live live-staging.json --allow-list config/indexes-allowed-deletions.json

# If clean, test deploy (won't run without WIF in local)
# The actual deploy happens in CI with WIF
```

---

## 6. Verify Production Setup

### Check Production Environment Settings
1. Go to GitHub → Settings → Environments → `production`
2. Verify:
   - ✅ Required reviewers: at least 1 person
   - ✅ Wait timer: 5 minutes (optional)
   - ✅ Environment variables set: `PRODUCTION_PROJECT_ID`, `WIF_PROVIDER_PRODUCTION`, `WIF_SERVICE_ACCOUNT_PRODUCTION`

### Test Production Workflow Dispatch
```bash
# On GitHub Actions tab, run "Firestore Indexes" workflow manually
# Select "production" environment
# Input: confirm = "sameface-production"
# It will:
# 1. Verify staging deploy succeeded for same commit
# 2. Export live production indexes
# 3. Diff (fail on unapproved deletions)
# 4. Deploy
# 4. Wait for READY
# 5. Run live-only query verification
```

---

## 7. Rotation & Revocation

### Rotate Service Account
```bash
# Create new service account
gcloud iam service-accounts create firestore-index-deployer-staging-v2 \
  --project=sameface-staging

# Grant same roles
gcloud projects add-iam-policy-binding sameface-staging \
  --member="serviceAccount:firestore-index-deployer-staging-v2@sameface-staging.iam.gserviceaccount.com" \
  --role="roles/datastore.indexAdmin"

# Update WIF binding to new service account
gcloud iam service-accounts add-iam-policy-binding \
  firestore-index-deployer-staging-v2@sameface-staging.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/.../attribute.repository/sameface920/sameface" \
  --project=sameface-staging

# Update GitHub environment variable
# WIF_SERVICE_ACCOUNT_STAGING = firestore-index-deployer-staging-v2@sameface-staging.iam.gserviceaccount.com

# Disable old service account
gcloud iam service-accounts disable firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com \
  --project=sameface-staging
```

### Revoke Access (Emergency)
```bash
# Disable the service account immediately
gcloud iam service-accounts disable firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com \
  --project=sameface-staging

# Or remove the WIF binding
gcloud iam service-accounts remove-iam-policy-binding \
  firestore-index-deployer-staging@sameface-staging.iam.gserviceaccount.com \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/.../attribute.repository/sameface920/sameface" \
  --project=sameface-staging
```

---

## Checklist for Safe Setup

- [ ] Staging service account created with `datastore.indexAdmin` + `serviceusage.serviceUsageConsumer`
- [ ] Production service account created with same roles
- [ ] Staging WIF pool created with repo restriction
- [ ] Production WIF pool created with repo + `environment == production` restriction
- [ ] Both pools can impersonate their respective service accounts
- [ ] GitHub `staging` environment created (no reviewers)
- [ ] GitHub `production` environment created (reviewers + wait timer)
- [ ] All 6 environment variables set in GitHub
- [ ] Dry-run diff passes against staging
- [ ] First staging deploy succeeds
- [ ] Staging query verification passes
- [ ] Production workflow dispatch works with confirmation
- [ ] Rollback procedure documented and tested

---

## References

| Doc | URL |
|-----|-----|
| Firestore Index Admin role | https://cloud.google.com/iam/docs/understanding-roles#datastore.indexAdmin |
| Workload Identity Federation | https://cloud.google.com/iam/docs/workload-identity-federation |
| GitHub Actions OIDC | https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect |
| Firebase CLI deploy indexes | https://firebase.google.com/docs/firestore/manage-data/indexes#deploy_indexes |