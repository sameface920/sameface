# Firestore Audit Logs — External Immutability Guide

## Overview

This document describes how to achieve **true external immutability** for Sameface audit logs. The Firestore security rules and application code provide application-level guarantees (append-only, hash-chained), but true immutability requires external infrastructure.

## Threat Model

| Threat | Mitigation by App | Mitigation by Infrastructure |
|--------|-------------------|------------------------------|
| Malicious app update | Code review, CI | External bucket with retention lock |
| Malicious admin action | Audit log (detects) | IAM restrictions, bucket retention lock |
| Compromised service account | Hash chain detection | IAM: no `datastore.documents.delete` |
| Accidental deletion | Hash chain detection | Bucket versioning + retention lock |
| Ransomware | Hash chain detection | Object versioning + retention lock |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      PRODUCTION ENVIRONMENT                      │
│  ┌─────────────────┐    ┌──────────────────┐    ┌────────────┐ │
│  │  App (Admin SDK) │───▶│  Firestore       │───▶│  Cloud     │ │
│  │  (Admin SDK)     │    │  auditLogs       │    │  Logging   │ │
│  └─────────────────┘    └──────────────────┘    └────────────┘ │
│         │                       │                    │          │
│         │ Export (daily/hourly) │                    │          │
│         ▼                       ▼                    ▼          │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │              EXTERNAL IMMUTABILITY LAYER                     ││
│  │  ┌──────────────────────────────────────────────────────┐  ││
│  │  │  GCS Bucket (Separate Project)                        │  ││
│  │  │  - Retention Lock (Compliance mode)                  │  ││
│  │  │  - Object Versioning Enabled                         │  ││
│  │  │  - Uniform Bucket-Level Access                       │  ││
│  │  │  - CMEK (Customer Managed Encryption Keys)           │  ││
│  │  │  - Uniform Bucket-Level Access                       │  ││
│  │  └──────────────────────────────────────────────────────┘  ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

---

## 1. External Immutable Bucket Setup

### 1.1 Create Separate Project
```bash
# Create a dedicated project for audit log archival
gcloud projects create sameface-audit-archive --name="Sameface Audit Archive"

# Link to billing
gcloud billing projects link sameface-audit-archive --billing-account=BILLING_ACCOUNT_ID
```

### 1.2 Create Bucket with Retention Lock
```bash
# Create bucket with uniform bucket-level access
gsutil mb -p sameface-audit-archive \
  -l us-central1 \
  -b on \
  gs://sameface-audit-logs

# Enable uniform bucket-level access
gsutil uniformbucketlevelaccess set on gs://sameface-audit-logs

# Enable object versioning
gsutil versioning set on gs://sameface-audit-logs

# Set retention policy (1 year minimum for compliance, 7 years recommended)
gsutil retention set 2555d gs://sameface-audit-logs

# LOCK THE RETENTION POLICY (IRREVERSIBLE!)
gsutil retention lock gs://sameface-audit-logs

# Verify retention lock
gsutil retention get gs://sameface-audit-logs
```

### 1.3 Enable Object Versioning
```bash
# Verify versioning is enabled
gsutil versioning get gs://sameface-audit-logs

# Should return: gs://sameface-audit-logs: Enabled
```

### 1.4 Enable CMEK (Customer Managed Encryption Keys)
```bash
# Create KMS key ring and key
gcloud kms keyrings create audit-logs-keyring --location=us-central1
gcloud kms keys create audit-logs-key --location=us-central1 --keyring=audit-logs-keyring --purpose=encryption

# Get key resource name
KEY_NAME=$(gcloud kms keys describe audit-logs-key --location=us-central1 --keyring=audit-logs-keyring --format="value(name)")

# Set default KMS key on bucket
gsutil kms authorize -k ${KEY_NAME} gs://sameface-audit-logs
gsutil kms encryption -k ${KEY_NAME} gs://sameface-audit-logs
```

### 1.5 Set Up Lifecycle Rules (Optional)
```bash
# Optional: Transition to cheaper storage class after 30 days
cat > lifecycle.json << 'EOF'
{
  "lifecycle": {
    "rule": [
      {
        "action": {"type": "SetStorageClass", "storageClass": "COLDLINE"},
        "condition": {"age": 90}
      },
      {
        "action": {"type": "SetStorageClass", "storageClass": "ARCHIVE"},
        "condition": {"age": 365}
      }
    ]
  }
EOF
gsutil lifecycle set lifecycle.json gs://sameface-audit-logs
```

---

## 2. Export Pipeline (Automated)

### 2.1 Cloud Function for Daily Export
```javascript
// functions/export-audit-logs/index.js
const { Firestore } = require('@google-cloud/firestore');
const { Storage } = require('@google-cloud/storage');

const firestore = new Firestore();
const storage = new Storage();
const BUCKET = 'sameface-audit-logs';

exports.exportAuditLogs = async (req, res) => {
  const firestore = new Firestore();
  const bucket = storage.bucket('sameface-audit-logs');
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const dateStr = yesterday.toISOString().split('T')[0];
  
  // Query audit logs for yesterday
  const startOfDay = new Date(yesterday);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(yesterday);
  endOfDay.setHours(23, 59, 59, 999);
  
  const collections = ['auditLogs'];
  
  for (const collection of ['auditLogs']) {
    const snapshot = await firestore.collection('auditLogs')
      .where('at', '>=', startOfDay)
      .where('at', '<=', endOfDay)
      .get();
    
    if (!snapshot.empty) {
      const fileName = `audit-logs/${dateStr}.ndjson`;
      const file = storage.bucket('sameface-audit-logs').file(`audit-logs/${dateStr}.ndjson`);
      
      const lines = [];
      for (const doc of snapshot.docs) {
        const data = doc.data();
        // Remove hash/prevHash for export (keep in Firestore only)
        const { hash, prevHash, ...data } = doc.data();
        lines.push(JSON.stringify({ ...data, id: doc.id }));
      }
      
      await bucket.file(`audit-logs/${dateStr}.ndjson`).save(
        lines.join('\n'),
        { contentType: 'application/x-ndjson' }
      );
    }
  }
  
  res.status(200).send('Export complete');
};
```

### 2.2 Cloud Scheduler for Daily Export
```bash
# Create Cloud Scheduler job for daily export at 2 AM UTC
gcloud scheduler jobs create http export-audit-logs-daily \
  --schedule="0 2 * * *" \
  --uri="https://REGION-PROJECT_ID.cloudfunctions.net/exportAuditLogs" \
  --http-method=POST \
  --time-zone="UTC" \
  --project=sameface-production
```

---

## 3. Verification & Monitoring

### 3.1 Daily Verification Script
```bash
#!/bin/bash
# verify-audit-export.sh
# Run daily via Cloud Scheduler or Cloud Run Job

PROJECT="sameface-production"
BUCKET="sameface-audit-logs"
DATE=$(date -d "yesterday" +%Y-%m-%d)
FILE="audit-logs/${DATE}.ndjson"

# Check file exists
if gsutil -q stat "gs://sameface-audit-logs/audit-logs/${DATE}.ndjson"; then
    echo "✅ Export file exists for ${DATE}"
    
    # Count lines
    LINES=$(gsutil cat "gs://sameface-audit-logs/audit-logs/${DATE}.ndjson" | wc -l)
    echo "Lines exported: ${LINES}"
    
    # Verify hash chain integrity (sample check)
    # Download first and last few lines, verify hash chain
else
    echo "❌ MISSING: Export file not found for ${DATE}"
    # Alert on-call
    exit 1
fi
```

### 3.2 Cloud Monitoring Alert
```yaml
# monitoring/alert-policies.yaml
displayName: "Audit Log Export Missing"
conditions:
  - displayName: "Audit export missing"
    conditionThreshold:
      filter: 'resource.type="cloud_function" AND metric.type="cloudfunctions.googleapis.com/function/execution_count"'
      comparison: COMPARISON_LT
      thresholdValue: 1
      duration: 3600s
      aggregations:
        - alignmentPeriod: 3600s
          perSeriesAligner: ALIGN_RATE
notificationChannels:
  - projects/PROJECT_ID/notificationChannels/CHANNEL_ID
```

---

## 4. Verification Procedures

### 4.1 Periodic Chain Verification
```bash
# Run weekly via Cloud Run Job
gcloud run jobs create verify-audit-chains \
  --image=gcr.io/PROJECT_ID/verify-audit-chains \
  --region=us-central1 \
  --schedule="0 3 * * 0"  # Weekly on Sunday
```

### 4.2 Verification Script
```python
# verify_audit_chain.py
import json
import hashlib
from google.cloud import firestore

def verify_chain(project_id, scope_key, from_seq=1, to_seq=None):
    db = firestore.Client(project=project_id)
    
    query = db.collection('auditLogs').where('scopeKey', '==', scope_key).order_by('seq')
    docs = list(db.collection('auditLogs').where('scopeKey', '==', scope_key).order_by('seq').stream())
    
    prev_hash = None
    errors = []
    
    for doc in docs:
        data = doc.to_dict()
        seq = data.get('seq')
        
        if seq < from_seq:
            continue
            
        # Verify prevHash
        if data.get('prevHash') != prev_hash:
            return False, f"Hash chain broken at seq {doc.id}: prevHash mismatch"
        
        # Recompute hash
        entry_copy = dict(data)
        del entry_copy['hash']
        canonical = json.dumps(entry_copy, sort_keys=True) + '|' + (prev_hash or '')
        computed_hash = hashlib.sha256(canonical.encode()).hexdigest()
        
        if data['hash'] != computed_hash:
            return False, f"Hash mismatch at seq {doc.id}"
        
        prev_hash = data['hash']
    
    return True, "Chain intact"
```

---

## 5. Incident Response Procedures

### 5.1 Tampering Detected

**IMMEDIATE ACTIONS:**
1. **Freeze**: Disable all write access to audit collections via IAM
   ```bash
   # Remove writer roles from app service account
   gcloud projects remove-iam-policy-binding PROJECT_ID \
     --member="serviceAccount:app@project.iam.gserviceaccount.com" \
     --role="roles/datastore.user"
   ```

2. **Export Evidence**
   ```bash
   # Export tampered scope to external bucket
   gcloud firestore export gs://sameface-audit-logs/incident-$(date +%s) \
     --collection-ids=auditLogs \
     --namespace-ids= \
     --async
   ```

3. **Compare with External Copy**
   ```bash
   # Download external copy
   gsutil cp gs://sameface-audit-logs/audit-logs/*.ndjson ./local/
   
   # Run verification on both copies
   python verify.py --local ./local --remote gs://sameface-audit-logs
   ```

3. **Assess Scope**
   - Which scopes affected?
   - How many entries tampered?
   - What data modified?

4. **Notify Stakeholders**
   - Security team
   - Legal/Compliance
   - Affected customers (if PII involved)

4. **Recovery**
   - If external copy clean: Re-import from external bucket
   - If both compromised: Full incident response

---

## 5. Compliance Checklist

| Requirement | Implementation | Verification |
|-------------|----------------|--------------|
| Immutable storage | GCS with retention lock | `gsutil retention get` |
| Versioning | Object versioning enabled | `gsutil versioning get` |
| Encryption | CMEK | `gsutil kms encryption` |
| Access control | IAM + uniform bucket access | `gsutil iam get` |
| Retention lock | 7-year compliance lock | `gsutil retention get` |
| Export automation | Cloud Function + Scheduler | Cloud Monitoring alert |
| Verification | Daily export + weekly chain check | Monitoring alerts |
| Tamper detection | Hash chain verification | Alert on failure |
| Incident response | Documented runbook | Quarterly drill |

---

## 6. Cost Estimation

| Component | Monthly Cost (est.) |
|-----------|---------------------|
| GCS Standard (1 TB) | ~$20 |
| CMEK (1 key) | ~$0.06/month |
| Cloud Functions (daily export) | ~$5 |
| Cloud Scheduler | Free (3 jobs/month free) |
| Cloud Monitoring | ~$5 |
| **Total** | **~$30/month** |

---

## 6. Checklist for Production Launch

- [ ] Separate project created (`sameface-audit-logs`)
- [ ] Bucket created with uniform access
- [ ] Retention lock set (7 years minimum)
- [ ] Object versioning enabled
- [ ] CMEK configured
- [ ] Lifecycle rules configured
- [ ] Export Cloud Function deployed
- [ ] Cloud Scheduler job created
- [ ] Monitoring alerts configured
- [ ] Verification script deployed as Cloud Run Job
- [ ] Monitoring alerts configured
- [ ] Incident response runbook documented
- [ ] Team trained on incident response
- [ ] Quarterly tamper test scheduled

---

## Appendix: Quick Reference Commands

```bash
# Check retention lock
gsutil retention get gs://sameface-audit-logs

# Check versioning
gsutil versioning get gs://sameface-audit-logs

# Check IAM
gsutil iam get gs://sameface-audit-logs

# Check retention lock status
gsutil retention get gs://sameface-audit-logs

# Export audit logs manually
gcloud firestore export gs://sameface-audit-logs/manual-$(date +%s) \
  --collection-ids=auditLogs

# Verify chain locally
python verify_chain.py --project sameface-production --scope workspace-abc123

# Emergency: remove write access
gcloud projects remove-iam-policy-binding PROJECT_ID \
  --member="serviceAccount:app@project.iam.gserviceaccount.com" \
  --role="roles/datastore.user"
```

---

*Document Version: 1.0*  
*Last Updated: 2025-11-18*  
*Review Date: 2026-02-18*