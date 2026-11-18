# Firestore Indexes Cutover Document

## Overview

This document describes the process for cutting over the new Firestore indexes configuration from the development/staging environment to production. The cutover is a deliberate, manual process that requires explicit approval.

## Current State

- **Development/Staging**: Uses `firestore.indexes.json` generated from `config/firestore-indexes.source.ts`
- **Production**: Currently uses the same indexes (deployed via Firebase CLI)
- **Waitlist page**: Currently live at `/waitlist` on `sameface.in` - **FROZEN**, must not be affected

## Cutover Procedure

### Pre-Cutover Checklist

- [ ] All index validation tests pass (`npm run indexes:check`)
- [ ] Query catalog validation passes (`npm run check-query-catalog`)
- [ ] Firestore indexes diff shows only expected changes (`npm run indexes:diff --live <live-indexes.json>`)
- [ ] No unapproved deletions in the diff
- [ ] Staging deployment successful and verified
- [ ] Staging query verification passes (`npm run verify-queries --project sameface-staging`)

### Cutover Steps

1. **Deploy to Staging**
   ```bash
   firebase deploy --only firestore:indexes --project sameface-staging
   ```

2. **Wait for Indexes to Build**
   - Monitor Firebase Console > Firestore > Indexes
   - Wait for all indexes to show "Enabled" status
   - This can take 10-30 minutes depending on data size

3. **Verify Staging**
   ```bash
   npx tsx scripts/verify-queries-live.ts --project sameface-staging
   ```

3. **Deploy to Production** (Manual Approval Required)
   ```bash
   firebase deploy --only firestore:indexes --project sameface-production
   ```

4. **Verify Production**
   ```bash
   npx tsx scripts/verify-queries-live.ts --project sameface-production --live-only
   ```

5. **Post-Cutover Verification**
   - Verify all marketing pages load correctly
   - Test waitlist page still works (FROZEN page)
   - Test new marketing pages load
   - Verify Firestore indexes show "Enabled" in Firebase Console
   - Run query verification: `npx tsx scripts/verify-queries-live.ts --project sameface-production`

## Rollback Procedure

If issues are detected after production deployment:

1. **Immediate Rollback**
   ```bash
   # Get previous indexes version from Firebase Console
   # Or use git to revert firestore.indexes.json
   git checkout HEAD~1 -- firestore.indexes.json
   firebase deploy --only firestore:indexes --project sameface-production
   ```

2. **Emergency Rollback** (if indexes are corrupted)
   - Use Firebase Console > Firestore > Indexes > "Delete index" for problematic indexes
   - Re-deploy previous known good configuration

## Waitlist Page Protection

The waitlist page at `/waitlist` is **FROZEN** and must NOT be affected by index changes:
- Uses its own Firestore rules (`waitlist-validator/firestore.rules`)
- Has its own indexes (waitlist, views collections)
- Must continue to function during and after cutover

**Verification Steps:**
1. Visit `https://sameface.in/waitlist` - verify page loads
2. Submit test email - verify it's added to Firestore
3. Check Firestore Console > waitlist collection - verify new entry
4. Verify no new requests to marketing routes

## Index Change Categories

| Change Type | Risk Level | Approval Required |
|-------------|------------|-------------------|
| New composite index | Low | Standard (CI passes) |
| Field override added | Low | Standard (CI passes) |
| Composite index removed | **HIGH** | Manual approval + `indexes-allowed-deletions.json` |
| Field override removed | Medium | Standard (CI passes) |
| Query scope changed | **HIGH** | Manual approval |

## Monitoring

Post-cutover monitoring for 24 hours:
- Firestore indexes status in Firebase Console
- Query latency metrics (should not increase)
- Error rates in Cloud Logging
- Waitlist conversion rate (should be unchanged)

## Contacts

| Role | Contact |
|------|---------|
| Firebase Project Owner | [Name/Email] |
| On-call Engineer | [Name/Phone] |
| Security Team | [Email] |

---

## Quick Reference Commands

```bash
# Generate indexes from source
npm run indexes:gen --write

# Validate indexes locally
npm run indexes:check

# Diff against live (staging)
npm run indexes:diff -- --live live-staging-indexes.json

# Diff against live (production)
npm run indexes:diff -- --live live-production-indexes.json --allow-list config/indexes-allowed-deletions.json

# Validate query catalog
npm run check-query-catalog

# Full validation pipeline
npm run check:rules

# Verify queries against live project
npx tsx scripts/verify-queries-live.ts --project sameface-staging
npx tsx scripts/verify-queries-live.ts --project sameface-production --live-only
```

---

*This document should be updated whenever the cutover process changes. Last updated: 2025-11-18*