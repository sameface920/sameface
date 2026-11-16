# Firestore Security Rules — Staged Release Checklist

## ⚠️ CRITICAL: Read This First

**Firestore rules take effect IMMEDIATELY for all clients.** There is no staging/preview for rules. A bad deploy breaks production instantly.

**NEVER deploy directly to production.** Follow this staged process every time.

---

## Pre-Release Checklist (Run Locally)

### 1. All Rules Tests Green
```bash
cd packages/shared
npm run check:rules
```
- ✅ `gen:rules-fields` — regenerates JSON from meta registries
- ✅ `lint:rules` — validates constants, patterns, coverage
- ✅ `test:rules` — starts emulator, runs full actor×collection×operation matrix
- All tests must pass. Zero failures.

### 2. Verify Waitlist Smoke Test Data
The waitlist-validator app uses its OWN rules file. Ensure:
- Local waitlist-validator emulator rules allow waitlist/views client writes
- Main app rules deny waitlist/views (Admin SDK only)
- No cross-contamination

---

## Staged Release Process

### Stage 1: Deploy to STAGING Firebase Project
```bash
# Use the staging project (NOT production)
firebase use sameface-staging  # or your staging project alias

# Deploy ONLY firestore rules
firebase deploy --only firestore:rules
```

**Expected output:**
```
=== Deploying to 'sameface-staging'...
i  firestore: reading indexes from firestore.indexes.json...
i  firestore: uploading rules firestore.rules...
✔  firestore: rules released to database
✔  Deploy complete!
```

### Stage 2: Run Smoke Tests Against STAGING

#### 2.1 Waitlist Form Submission
1. Open staging waitlist page (waitlist-validator app on staging)
2. Submit a test email: `test+staging@sameface.ai`
3. Verify: "You're on the list!" appears
4. Check Firestore Console (staging project):
   - `waitlist` collection has new document with email, idea, utm params, createdAt
   - No errors in console

#### 2.2 Duplicate Email Rejection
1. Submit same email again
2. Verify: "You're already on the list! 🎉" appears
3. No second document created

#### 2.3 Page View Logging
1. Visit waitlist page
2. Check Firestore Console: `views` collection has entry with `idea`, `utm_*`, `createdAt`

#### 2.4 Authenticated User Flow (Main App on Staging)
1. Sign in with Google on staging main app
2. Verify session cookie created (`__sf_session`)
3. Check user document exists in `users` (provisioned by server)
4. Verify workspace created in `workspaces`
5. Try client writes:
   - Update displayName → should succeed
   - Update email → should be DENIED (server-only)
   - Create character → should succeed (if editor+)
   - Update workspace plan → should be DENIED (server-only)

#### 2.5 Forbidden Operations (Should All Be DENIED)
| Operation | Expected Result |
|-----------|-----------------|
| Client creates workspace | DENIED |
| Client creates user doc | DENIED |
| Editor updates workspace name | DENIED |
| Admin changes plan/credits/limits | DENIED |
| Member reads creditLedger | DENIED |
| Client writes to auditLogs | DENIED |
| User reads another workspace by ID | DENIED |
| Removed member accesses workspace | DENIED |
| Invited member reads content | DENIED |

### Stage 3: Deploy to PRODUCTION (Quiet Hour Only)

**Schedule:** Low-traffic window (e.g., 2-4 AM UTC)

```bash
firebase use sameface-production  # production project alias

firebase deploy --only firestore:rules
```

**Monitor immediately after deploy:**
- Firebase Console > Firestore > Rules > "Active ruleset" shows new version
- Check Cloud Logging for any permission denied errors
- Verify waitlist form still works on production waitlist-validator

### Stage 4: Post-Deploy Verification (Production)

Run the same smoke tests from Stage 2 against **production**:
- Waitlist form submission
- Duplicate rejection
- Page view logging
- Authenticated user flows (if main app deployed)

---

## Rollback Procedure

If something breaks in production:

### Option 1: Git Restore + Redeploy (Preferred)
```bash
# 1. Find the previous rules commit
git log --oneline -10 apps/web/firestore.rules

# 2. Checkout previous version
git checkout <previous-commit> -- apps/web/firestore.rules

# 3. Deploy immediately
firebase use sameface-production
firebase deploy --only firestore:rules
```

### Option 2: Firebase Console Rules History
1. Open Firebase Console → Firestore → Rules
2. Click **"History"** tab
3. Find previous working ruleset
4. Click **"Rollback"** (or copy-paste into editor and publish)

### Option 3: Emergency Disable (Last Resort)
If rules are catastrophically broken and you can't deploy fast enough:
```bash
# Deploy empty deny-all rules (blocks ALL client access)
cat > emergency.rules << 'EOF'
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
EOF
firebase deploy --only firestore:rules --force
```
⚠️ This breaks ALL client SDK access. Only use if production is leaking data.

---

## Release Checklist Template

Copy this for each release:

```
## Release: [Date] [Rules Version/Commit]

### Pre-Release
- [ ] npm run check:rules — ALL GREEN
- [ ] Test matrix: X passed, 0 failed
- [ ] Rules coverage: Y% (target 100%)
- [ ] Max doc reads per path: Z (≤3)

### Staging Deploy
- [ ] firebase use sameface-staging
- [ ] firebase deploy --only firestore:rules
- [ ] Waitlist form submit: PASS
- [ ] Waitlist duplicate: PASS
- [ ] Page view logging: PASS
- [ ] Auth user provisioning: PASS
- [ ] Client write allow-list: PASS
- [ ] Forbidden ops all DENIED: PASS

### Production Deploy
- [ ] Scheduled for: [Date/Time UTC]
- [ ] firebase use sameface-production
- [ ] firebase deploy --only firestore:rules
- [ ] Rules version in console: [version]
- [ ] Post-deploy waitlist: PASS
- [ ] Post-deploy auth: PASS
- [ ] No permission errors in logs: PASS

### Rollback Ready
- [ ] Previous rules commit: [commit-hash]
- [ ] Console history rollback tested: [yes/no]

### Sign-off
- [ ] Engineer: [Name]
- [ ] Time: [Timestamp]
```

---

## CI Integration (GitHub Actions)

Add to `.github/workflows/firestore-rules.yml`:

```yaml
name: Firestore Rules Check

on:
  push:
    paths:
      - 'apps/web/firestore.rules'
      - 'packages/shared/src/meta/**'
      - 'packages/shared/src/limits.ts'
      - 'packages/shared/tests/security/**'
      - 'packages/shared/scripts/lint-rules.ts'
  pull_request:
    paths:
      - 'apps/web/firestore.rules'
      - 'packages/shared/**'

jobs:
  rules-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run gen:rules-fields
        working-directory: packages/shared
      - run: npm run lint:rules
        working-directory: packages/shared
      # Note: Full emulator tests require Java; can run in separate job
      # - uses: firebase/extended-github-actions/firebase-emulators@v1
      #   with:
      #     emulators: firestore
      # - run: npm run test:rules:vitest
      #   working-directory: packages/shared

  # Optional: Full emulator test with Java
  rules-test:
    runs-on: ubuntu-latest
    needs: rules-check
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
      - run: npm ci
      - run: npm run test:rules
        working-directory: packages/shared
```

---

## Emergency Contacts

| Role | Contact |
|------|---------|
| Firebase Project Owner | [Name/Email] |
| On-call Engineer | [Name/Phone] |
| Security Team | [Email] |

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-11-16 | [Author] | Initial production-grade rules with full matrix, meta registries, lint, tests |

---

**REMEMBER: Rules changes are instant and global. Test thoroughly. Deploy to staging first. Keep rollback ready.**