# Audit Log System Design — Sameface

**Classification**: Internal — Security Architecture
**Version**: 1.0 (Draft)
**Status**: Design Phase
**Owner**: Platform Security

---

## Executive Summary

This document specifies the design for a **server-only, append-only, tamper-evident audit trail** for the Sameface platform. Every sensitive action produces an immutable, hash-chained record with no personal data. The system is production-grade: atomic with the action where it matters, race-safe, idempotent, verifiable, exportable, and documented.

---

## 1. Properties

| # | Property | Description |
|---|----------|-------------|
| 1 | **Server-only** | No client path can write or read audit logs. All writes via Admin SDK in server code. |
| 2 | **Append-only** | Writer exposes ONLY an `append` function using `create()` (fails if doc exists). No update/delete functions exist in the writer module. |
| 3 | **Tamper-evident** | Per-scope hash chain with contiguous sequence numbers. Each entry contains `prevHash` and `hash = SHA-256(canonical(entry) + prevHash)`. |
| 4 | **Atomic with business change** | Critical actions: audit write is part of the same Firestore transaction as the action. If audit fails, action fails (fail closed). |
| 5 | **Idempotent** | Retrying the same action with the same idempotency key never creates a duplicate. Same key + different content = error. |
| 6 | **Privacy-safe** | No raw PII, no raw IPs, bounded size. Actor refs are HMAC-hashed or opaque. IPs truncated. Before/after diffs redacted. |
| 7 | **Verifiable** | Read-only `verifyChain()` proves nothing was changed, removed, or inserted. Checkpoints enable incremental verification. |
| 7 | **Exportable** | NDJSON export to external bucket the app cannot modify. Periodic checkpoints enable incremental verification. |

---

## 2. Honest Limitations

| What this system PROVIDES | What this system CANNOT prevent |
|---------------------------|--------------------------------|
| ✅ Detects tampering by anyone with database admin rights (hash chain breaks) | ❌ Cannot prevent a privileged DB admin from deleting/overwriting entries (Firestore permits it) |
| ✅ Detects missing/inserted/reordered entries (sequence gaps, hash mismatches) | ❌ Cannot prevent a privileged DB admin from forging a valid chain if they have write access |
| ✅ Cryptographic proof of integrity for exported data | ❌ Cannot prevent a privileged admin from exporting, modifying, re-importing |

**Real prevention requires external measures (must be set up manually):**
- External immutable copy: GCS bucket in separate project with retention lock (irreversible) and restricted IAM
- Restricted IAM: No `datastore.indexAdmin` or `datastore.owner` for app service account in production
- Cloud Audit Logs alerting: Alert on any Admin SDK writes to audit collections by identities other than the app service account
- Periodic chain head hashes anchored in external copy as immutable proof

**This task provides detection and evidence. Prevention requires external infrastructure you must set up.**

---

## 3. Chain Scopes & Contention Model

### Scope Definition
| Scope Type | Scope Key | Use Case |
|------------|-----------|----------|
| Workspace | `{workspaceId}` | All workspace-scoped actions (members, characters, projects, credits, billing) |
| Platform | `platform` | Global admin actions, system jobs, auth system events |
| Platform Shard | `platform-shard-N` | High-volume platform events (configurable shard count, default 1) |

### Contention Model
- **Single global chain** → all writes serialize through one document (Firestore sustained write limit: 1 write/sec/doc). Would bottleneck at ~1 QPS.
- **Per-workspace chains** → contention isolated to workspace. Typical workspace: < 10 writes/sec. Contention only during bulk ops.
- **Sharded platform chain** → for high-volume platform events (e.g., auth.login at scale). Default 1 shard; configurable via `config.shardCount`.

### Sharded Alternative
```typescript
// Scope key derivation
function getScopeKey(action, context) {
  if (context.workspaceId) return context.workspaceId;
  if (config.shardCount > 1) {
    const shard = hash(context.actorId) % config.shardCount;
    return `platform-shard-${shard}`;
  }
  return 'platform';
}
```
**Default**: `shardCount = 1` (no sharding). Enable only when platform write throughput exceeds ~500 writes/sec sustained.

---

## 4. Criticality Classification

Each action in the registry has a criticality level:

| Criticality | Behavior | Default Actions |
|-------------|----------|-----------------|
| **critical** | Audit write is part of the SAME Firestore transaction as the action. If audit write fails → action fails (fail closed). | `credits.adjusted`, `billing.refund`, `plan.changed`, `member.invited`, `member.role_changed`, `member.removed`, `character.locked`, `project.deleted`, `data.export_requested`, `data.deleted`, `auth.session.revoked`, `admin.*`, `moderation.decision`, `user.created`, `workspace.created`, `character.locked` |
| **best-effort** | Written after the action through a durable retry outbox. Failures logged but never block the user. | `auth.login`, `auth.session.created`, `job.started`, `job.completed`, `job.failed`, `moderation.queued` |

> **DECISION-AUDIT-001**: Criticality defaults as above. Override requires security review. [CONFIRM WITH SECURITY LEAD]

---

## 5. Data Model

### Collections

| Collection | Path | Purpose | Mutability |
|------------|------|---------|------------|
| `auditLogs` | `auditLogs/{entryId}` | Immutable audit entries | Append-only via `create()` |
| `auditChains` | `auditChains/{scopeKey}` | Chain head: `{ scope, seq, lastHash, updatedAt, shard }` | Mutable (only writer advances) |
| `auditKeys` | `auditKeys/{sha256(idempotencyKey)}` | Idempotency: `{ entryId, scopeKey, contentHash, createdAt }` | Immutable |
| `auditOutbox` | `auditOutbox/{id}` | Pending best-effort entries | Mutable (append, mark dead-letter) |
| `auditCheckpoints` | `auditCheckpoints/{scopeKey}-{seq}` | Periodic checkpoints for fast verification | Immutable |

### AuditLogDoc Fields

| Field | Type | Description |
|-------|------|-------------|
| `id` | `AuditId` | `{scopeKey}-{seq padded to 12 digits}` (e.g., `workspace-abc123-000000000042`) |
| `scopeKey` | string | Workspace ID, `platform`, or `platform-shard-N` |
| `seq` | number | Contiguous sequence number within scope (1, 2, 3...) |
| `at` | Timestamp | Server timestamp when action occurred |
| `action` | `AuditAction` | Typed action from registry |
| `actor` | `AuditActor` | `{ type, id (HMAC/opaque), role? }` |
| `target` | `AuditTarget` | `{ type, id, workspaceId? }` |
| `before` | JSON? | Redacted state before (max `AUDIT_DIFF_MAX_BYTES`) |
| `after` | JSON? | Redacted state after (max `AUDIT_DIFF_MAX_BYTES`) |
| `reason` | string? | Required for admin/adjust actions (min 10 chars) |
| `traceId` | string | Distributed trace ID |
| `ipTruncated` | string? | Truncated IP (IPv4: last octet zeroed; IPv6: first 48 bits) |
| `userAgentFamily` | enum? | Coarse browser family (never full UA string) |
| `requestId` | string? | Request correlation ID |
| `prevHash` | string/null | Hash of previous entry (null for genesis) |
| `hash` | string | `SHA-256(canonical(entryWithoutHash) + prevHash)` |
| `schemaVersion` | int | Schema version |
| `criticality` | enum | `critical` \| `best-effort` |

### Hash Chain

```
hash = SHA-256( canonicalJSON(entryWithoutHash) + "|" + (prevHash ?? "") )
```

- First entry of a scope: `prevHash = null` (genesis uses fixed genesis value)
- Canonical JSON: stable key order (sorted), no timestamps from client, seq and scopeKey included
- Never include secrets in hashed content

---

## 6. Hash Chain & Sequence

### Entry ID Format
```
{scopeKey}-{seq padded to 12 digits}
Examples:
  workspace-abc123-000000000001
  platform-000000000042
  platform-shard-3-000000000007
```

### Sequence Allocation
- Transaction reads `auditChains/{scopeKey}` → gets `seq`
- Allocates `seq = lastSeq + 1`
- Creates `auditLogs/{entryId}` with `create()` (fails if exists)
- Updates `auditChains/{scopeKey}` with new `seq`, `lastHash`, `updatedAt`

### Concurrency Control
- Transaction reads chain head → concurrent appends serialize via Firestore retry
- Bounded retry with jitter on `ABORTED` (max 5 retries)
- After max retries → `AuditContentionError`
- Critical section kept tiny: no network calls, no heavy work inside transaction

---

## 7. Writer API

### Location
`packages/audit` (server-only, `import "server-only"`)

### Public API
```typescript
createAuditWriter({ db, clock, hashSalt, logger, config }) → {
  append,
  appendInTransaction,
  appendBestEffort,
  drainOutbox
}
```

### Functions

#### `append(input)` → `{ entryId, seq, hash, deduplicated }`
- Own transaction: reads `auditChains/{scope}`, `auditKeys/{key}`
- Allocates `seq = last + 1`, computes hash
- Creates `auditLogs/{id}` with `create()` semantics
- Creates `auditKeys`, updates chain head
- Returns `{ entryId, seq, hash, deduplicated }`

#### `appendInTransaction(tx, input)` → handle
- For **critical** actions inside caller's transaction
- Caller calls `prepareAudit(tx, input)` FIRST (reads head + key)
- Returns handle with `commit(tx)` that performs writes
- **Ordering guarantee**: caller must call `prepareAudit` before any business write
- If audit fails → entire transaction aborts (fail closed)

#### `appendBestEffort(input)` → `{ queued: boolean }`
- For **best-effort** actions
- Attempts direct `append`; on failure → writes to `auditOutbox`
- Never throws to caller; logs failure
- Returns `{ queued: true }` if fallback used

#### `drainOutbox({ limit })` → `{ processed, failed, deadLettered }`
- Processes pending outbox items with exponential backoff + jitter
- Idempotent: retrying cannot create duplicates
- Dead-letters after N attempts → flagged state + structured error log

---

## 8. Input Validation & Privacy

### Input Schema (strict Zod, rejects unknown keys)
- `action` must exist in `AUDIT_ACTIONS` registry
- `reason` required when registry says so (min 10 chars for admin/adjust)
- `before` / `after`: pass through `redactPii()` + action's redaction profile
- Size limit: reject if canonical JSON > `AUDIT_DIFF_MAX_BYTES` (8192 bytes)
- Actor ref: must be opaque ID or HMAC (reject anything with `@` or email-like)

### Context Enrichment (auto-populated)
- `traceId`, `requestId` from AsyncLocalStorage context (if present)
- `ipTruncated` via `truncateIp()` (never full IP)
- `userAgentFamily` coarse enum (never full UA string)
- No user agent string, email, name, token, or full IP ever stored

### Idempotency
- Caller provides `idempotencyKey` (e.g., `{action}:{targetId}:{businessOpId}`)
- Same key + same content → `deduplicated: true`, creates nothing
- Same key + different content → `audit_idempotency_mismatch` error
- Keys hashed via SHA-256 into `auditKeys` doc IDs (max 128 chars)

---

## 9. Observability

### Structured Log Events
| Event | Fields |
|-------|--------|
| `audit.append.success` | action, scope, seq, durationMs, deduplicated |
| `audit.append.failure` | errorCode, scope, action |
| `audit.outbox.queued` | action, scope |
| `audit.outbox.drained` | processed, failed, deadLettered |
| `audit.outbox.dead_letter` | action, scope, attempts, lastError |
| `audit.chain.verify.ok` | scope, checked, durationMs |
| `audit.chain.verify.failed` | scope, firstBadSeq, reason |

### Privacy in Logs
- Hashed IDs only
- Never log `before`, `after`, emails, names, tokens, full IPs
- Sentry: capture unexpected errors once with tags `area: "audit"`, never the payload

---

## 10. Verification & Checkpoints

### `verifyChain({ db, scopeKey, fromSeq?, toSeq? })` → Read-only
- Pages through entries in seq order
- Checks: contiguity (no gaps/duplicates), `prevHash` linkage, recomputed hash equality, chain head matches last entry hash, schema validity
- Returns: `{ ok, checked, firstBadSeq?, reason? }`
- Cursor pagination, bounded memory

### Checkpoints
- Every N entries (default 500) or on demand → `auditCheckpoints/{scopeKey}-{seq}`
- Contains: `headHash`, `count`, `createdAt`
- `verifyChain` can use checkpoints for incremental verification

### CLI Scripts (read-only, emulator by default)
- `scripts/audit-verify.ts --scope <key> [--all] [--project]` — exits non-zero on tampering
- `scripts/audit-export.ts --scope <key> --from <seq> --to <seq> --out <dir>` — NDJSON + manifest with counts, head hash, file SHA-256

### Nightly Job (code + instructions; scheduler wired manually)
- Verifies recently written scopes since last checkpoint
- Creates checkpoints
- Drains outbox
- Emits alertable log events on failure

---

## 11. Integration Plan

### Call Sites to Replace (Phase 3)
| File | Current | Replacement |
|------|---------|-------------|
| `provision.ts` | Direct `tx.set(auditRef, ...)` | `writer.prepareAudit(tx, input)` + `handle.commit(tx)` inside same transaction |
| `repair-provision.ts` | Direct `db.collection('auditLogs')` reads | `verifyChain()` |

### Typed Helper Functions
```typescript
auditMemberRoleChanged({ workspaceId, actorId, targetId, oldRole, newRole, reason })
auditCreditsAdjusted({ workspaceId, actorId, amount, reason, balanceBefore, balanceAfter })
auditPlanChanged({ workspaceId, actorId, oldPlan, newPlan })
auditCharacterLocked({ workspaceId, actorId, characterId, reason })
auditPlanChanged, auditMemberRoleChanged, auditCreditsAdjusted, ...
```

### Admin Read Helper (Future Admin Tool)
```typescript
queryAudit({ scopeKey | workspaceId, action?, from?, to?, cursor, limit })
```
- Paginated, authorization-checked by caller
- Only exposed to platform admins & workspace owners/admins
- Queries: `workspaceId asc + at desc`, `scopeKey asc + seq asc`, `action asc + at desc`

---

## 12. Security & Rules

### Firestore Rules (Current State ✅)
| Collection | Client Read | Client Write |
|------------|-------------|--------------|
| `auditLogs` | ❌ DENY | ❌ DENY |
| `auditChains` | ❌ DENY | ❌ DENY |
| `auditKeys` | ❌ DENY | ❌ DENY |
| `auditOutbox` | ❌ DENY | ❌ DENY |
| `auditCheckpoints` | ❌ DENY | ❌ DENY |

> **Confirmed**: Current rules deny all client access to audit collections. No changes needed.

### Append-Only Guard (CI)
- `scripts/check-audit-append-only.ts` — FAILS if any file outside `packages/audit` touches audit collections with `set`, `update`, `delete`, `batch`, or `runTransaction`
- ESLint rule: no-restricted-syntax for audit collection names outside allow-listed package

---

## 13. Privacy & Legal

### Account Deletion & Audit Retention
- Records contain only opaque actor refs (HMAC) and redacted diffs
- **Lawful basis assumption**: [CONFIRM WITH LAWYER] — legitimate interest for security/audit
- Pseudonym salt rotation: rotate HMAC salt periodically; re-hash actor IDs in audit log without breaking chain (recompute chain from genesis)
- Reference erasure: if actor ref must be erased, replace with `[ERASED]` + recompute chain from that point

### Retention
- **Default**: 12 months minimum [CONFIRM WITH LAWYER]
- TTL/deletion: only via documented archival procedure (use checkpoints; never delete from middle of chain)
- External bucket: retention lock (irreversible) + versioning

---

## 14. DECISIONS & PLACEHOLDERS

| ID | Decision | Default | Status |
|----|----------|---------|--------|
| DECISION-AUDIT-001 | Criticality defaults | As listed in §4 | [CONFIRM WITH SECURITY LEAD] |
| DECISION-AUDIT-002 | Retention period | 12 months minimum | [CONFIRM WITH LAWYER] |
| DECISION-AUDIT-003 | Who can read audit logs | Platform admins + workspace owners/admins | [CONFIRM WITH SECURITY LEAD] |
| DECISION-AUDIT-004 | Checkpoint interval | 500 entries | Tunable |
| DECISION-AUDIT-005 | Platform shard count | 1 (no sharding) | Enable when >500 writes/sec |
| DECISION-AUDIT-006 | External bucket | Separate project, retention lock | Manual setup required |
| DECISION-AUDIT-007 | Lawful basis | Legitimate interest (security) | [CONFIRM WITH LAWYER] |
| DECISION-AUDIT-008 | Pseudonym salt rotation | Periodic, re-hash chain | Design included |

---

## 15. Incident Procedure (verifyChain Fails)

1. **Freeze**: Stop all writes to affected scope (feature flag or IAM)
2. **Export**: Run `audit-export` for affected scope + external bucket copy
3. **Compare**: Run `verifyChain` on local copy and external bucket copy
4. **Identify**: Note `firstBadSeq` and `reason` from verification
3. **Compare**: Cross-reference with external bucket copy (immutable anchor)
4. **Assess**: Determine scope of tampering (single entry? range? head?)
4. **Report**: Security incident report with evidence (hashes, sequences, timestamps)
5. **Recover**: If external copy clean → restore from external. If both tampered → incident response
6. **Do NOT repair in place** — never modify audit logs in place

---

## 16. Appendix: Adding a New Audited Action

1. Add to `AUDIT_ACTIONS` in `packages/shared/src/entities/audit.ts`
2. Add metadata in registry: `{ criticality, requiresReason, redactionProfile }`
3. Define `before`/`after` typed shapes (Zod) for the action
4. Add typed helper: `auditNewAction(input)` → builds correct input
5. Add tests: valid input, missing reason, over-limit, idempotency, criticality behavior
6. Add to query catalog if new query shape needed
6. Add composite index if needed via `config/firestore-indexes.source.ts`
7. Run `npm run gen:rules-fields`, `npm run indexes:gen --write`, `npm run indexes:check`
7. Update docs: add to action registry table in this doc

---

## 17. Verification & Export Commands

```bash
# Verify a scope
npx tsx scripts/audit-verify.ts --scope workspace-abc123 --project demo-sameface

# Export scope for archival
npx tsx scripts/audit-export.ts --scope workspace-abc123 --out ./exports/ws-abc123

# Full verification (all scopes)
npx tsx scripts/audit-verify.ts --all --project demo-sameface

# Export with manifest
npx tsx scripts/audit-export.ts --all --out ./exports/all --manifest
```

---

## 18. Files to Create/Modify

| File | Action |
|------|--------|
| `docs/security/audit.md` | This document |
| `docs/security/audit-findings.md` | Rule gaps (if any) |
| `docs/security/audit-immutability.md` | External immutability guide |
| `packages/audit/` | New package (writer, verification, outbox) |
| `packages/shared/src/entities/audit.ts` | Add missing fields, metadata |
| `config/firestore-indexes.source.ts` | Add composite indexes for audit queries |
| `scripts/audit-verify.ts` | CLI verification |
| `scripts/audit-export.ts` | NDJSON export + manifest |
| `scripts/audit-drain-outbox.ts` | Outbox drainer |
| `scripts/audit-verify-chain.ts` | `verifyChain` implementation |
| `scripts/check-audit-append-only.ts` | CI guard |
| `scripts/audit-export.ts` | Export + manifest |
| `scripts/check-audit-append-only.ts` | CI guard |
| `docs/security/audit-findings.md` | Rules gaps (if any) |
| `docs/security/audit-immutability.md` | External immutability guide |

---

## 18. Testing Requirements (Summary)

| Category | Coverage |
|----------|----------|
| Unit | Hash determinism, genesis, seq allocation, id format, redaction, size limits, reason reqs, actor ref validation, idempotency, criticality |
| Integration | 100 seq appends + verifyChain; 50 parallel appends same scope → contiguous 1..50; 50 parallel different scopes no blocking; retry on ABORTED; appendInTransaction rollback; appendBestEffort fallback; dead-letter after max attempts |
| Tamper | Modify field, delete middle, delete last, insert forged, reorder, change head, replay old head, duplicate under different ID |
| Property | Random valid sequences always verify; single-byte mutation fails; random interleavings keep sequences contiguous |
| Append-only guard | Planted update/delete detected; API surface snapshot test |
| Rules | Matrix tests for 5 audit collections (all actors, all ops DENIED) |
| Provisioning | First login → user+workspace+member+ledger+2 audit entries valid chain; repeat login → none; forced failure → none |
| Performance | p50/p95 latency (no contention, 10-way, 50-way); reads/writes per append; max sustained appends/sec |

---

## 19. Open Questions (Must Resolve Before Implementation)

| # | Question | Default | Owner |
|----|----------|---------|-------|
| 1 | Retention period | 12 months | Legal |
| 2 | Critical action list final | As in §4 | Security Lead |
| 3 | Who reads audit logs | Platform admins + workspace owners/admins | Security Lead |
| 4 | Checkpoint interval | 500 entries | Platform |
| 5 | Shard count default | 1 | Platform |
| 6 | External bucket setup | Separate project, retention lock | DevOps |
| 7 | Lawful basis | Legitimate interest (security) | Legal |
| 8 | Pseudonym salt rotation | Periodic, re-hash chain | Security |

---

*End of Design Document. Next: Phase 2 — Data Model & Shared Additions.*