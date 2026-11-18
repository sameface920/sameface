# Sameface Firestore Security Rules — Architecture & Access Control

## Overview

This document describes the Firestore security rules for the Sameface platform (`apps/web/firestore.rules`). The rules enforce **least-privilege access** for direct client-SDK operations from browsers and mobile apps. All server-side operations use the **Firebase Admin SDK**, which bypasses these rules entirely.

**Key Principles:**
- **Default deny**: Everything not explicitly allowed is denied.
- **Server wins**: Admin SDK (API routes, Cloud Functions) has full access.
- **Explicit operations**: Every rule uses `get`, `list`, `create`, `update`, `delete` — no `read`/`write` shortcuts.
- **No bare `request.auth != null`**: All conditions use explicit helper functions.
- **Server-only fields blocked**: Fields marked `SERVER_ONLY_FIELDS` in `@sameface/shared` meta registry can never be written by clients.
- **Client-writable fields allow-listed**: Only fields in `CLIENT_WRITABLE_FIELDS` may be written, with type/size validation.

---

## Collections & Access Matrix

| Collection | Path | Client Read | Client Write | Notes |
|------------|------|-------------|--------------|-------|
| **users** | `/users/{uid}` | Owner only (`get`) | Owner only (`update` client-writable fields) | `create`/`delete` denied; server provisions |
| **users/consents** | `/users/{uid}/consents/{id}` | Owner (`get`, `list`) | None | Server-only writes |
| **users/notifications** | `/users/{uid}/notifications/{id}` | Owner (`get`, `list`) | Owner (`update` `readAt` only) | |
| **workspaces** | `/workspaces/{ws}` | Active members (`get`) | Owner/Admin (`update` `name` only) | `create`/`delete`/`list` denied |
| **members** | `/workspaces/{ws}/members/{uid}` | Active members (`get`, `list`) | None | Role changes server-only |
| **characters** | `/workspaces/{ws}/characters/{id}` | `canRead` (viewer+) | `canEdit` (editor+) | `delete` admin only |
| **characters/profileVersions** | `/workspaces/{ws}/characters/{id}/profileVersions/{v}` | `canRead` | **None** | Immutable, server-created |
| **series** | `/workspaces/{ws}/series/{id}` | `canRead` | `canEdit` | `delete` admin only |
| **projects** | `/workspaces/{ws}/projects/{id}` | `canRead` | `canEdit` (draft/archived only) | Status transitions limited; `delete` admin only |
| **projects/scenes** | `/workspaces/{ws}/projects/{id}/scenes/{id}` | `canRead` | `canEdit` | `delete` editor+ |
| **assets** | `/assets/{id}` | Active members of asset's workspace (`get`) | **None** | Uploads via presigned URLs |
| **jobs** | `/jobs/{id}` | Active members of job's workspace (`get`) | **None** | Server manages lifecycle |
| **creditLedger** | `/creditLedger/{id}` | Admin only (`isAdminOf`) | **None** | Sensitive billing data |
| **auditLogs** | `/auditLogs/{id}` | **None** | **None** | Server-only |
| **idempotency** | `/idempotency/{id}` | **None** | **None** | Server-only |
| **stripeEvents** | `/stripeEvents/{id}` | **None** | **None** | Server-only |
| **moderationCases** | `/moderationCases/{id}` | **None** | **None** | Server-only |
| **waitlist** | `/waitlist/{email}` | **None** (main app) | **None** (main app) | **LIVE** — waitlist-validator has own rules |
| **views** | `/views/{id}` | **None** (main app) | **None** (main app) | **LIVE** — waitlist-validator has own rules |
| **voices** | `/voices/{id}` | Signed-in (`get`, `list`) | None | Global catalog |
| **templates** | `/templates/{id}` | Signed-in (`get`, `list`) | None | Global catalog |
| **plans** | `/plans/{id}` | Signed-in (`get`, `list`) | None | Global catalog |

### Collection Group Rules

| Collection Group | Path | Client Read | Purpose |
|-----------------|------|-------------|---------|
| **members** | `/{path=**}/members/{uid}` | Signed-in, own membership only (`resource.data.uid == request.auth.uid`) | "My workspaces" queries |

---

## Role Hierarchy & Permissions

```
viewer < editor < admin < owner
```

| Permission | viewer | editor | admin | owner |
|------------|--------|--------|-------|-------|
| Read workspace | ✅ | ✅ | ✅ | ✅ |
| Read content (characters, series, projects, scenes) | ✅ | ✅ | ✅ | ✅ |
| Create content | ❌ | ✅ | ✅ | ✅ |
| Update content | ❌ | ✅ | ✅ | ✅ |
| Delete scenes | ❌ | ✅ | ✅ | ✅ |
| Delete characters/series/projects | ❌ | ❌ | ✅ | ✅ |
| Update workspace name | ❌ | ❌ | ✅ | ✅ |
| Read credit ledger | ❌ | ❌ | ✅ | ✅ |
| Manage members (invite, change roles) | ❌ | ❌ | Server only | Server only |

**Decision**: Member management (invites, role changes, removals) is **server-only** via API routes. Clients never write to `/members` collection.

---

## Server-Only Fields (Per Entity)

Clients can **never** write these fields. They are blocked in both `create` and `update` operations.

### User
```
id, email, emailVerified, defaultWorkspaceId, authProviders, flags, legal,
lastLoginAt, attribution, deletedAt, createdAt, updatedAt, schemaVersion
```

### Workspace
```
ownerUid, plan, credits, billing, limits, region, deletedAt, createdAt, updatedAt, schemaVersion
```

### Member
```
uid, workspaceId, joinedAt, createdAt, updatedAt, schemaVersion
```

### Character
```
id, workspaceId, status, activeProfileVersion, thumbnailAssetId, archivedAt, createdAt, updatedAt, schemaVersion
```

### CharacterProfileVersion
```
version, createdBy, createdAt, contentHash, schemaVersion
```

### Series
```
id, workspaceId, episodeCount, createdAt, updatedAt, schemaVersion
```

### Project
```
id, workspaceId, status, version, latestJobId, sceneCount, createdAt, updatedAt, schemaVersion
```

### Scene
```
id, projectId, keyframeAssetId, clipAssetId, voiceAssetId, moderation, createdAt, updatedAt, schemaVersion
```

### Asset
```
id, workspaceId, sha256, storageKey, createdBy, moderation, expiresAt, createdAt, updatedAt, schemaVersion
```

### Job
```
workspaceId, steps, quoteId, creditsReserved, creditsCommitted, creditsReleased,
costEstimateMicros, costActualMicros, idempotencyKey, traceId, lease, requestedBy, schemaVersion
```

### Ledger
```
id, workspaceId, balanceAfter, reservedAfter, createdAt, schemaVersion
```

### Audit
```
id, at, before, after, traceId, prevHash, hash, schemaVersion
```

---

## Client-Writable Fields (Per Entity)

Only these fields may appear in client `create`/`update` payloads. All are validated for type and size.

| Entity | Client-Writable Fields |
|--------|------------------------|
| **user** | `displayName` (string, ≤80), `photoUrl` (HTTPS URL, ≤2048), `locale` (BCP-47), `theme` (light/dark/system), `onboarding` (map: done, step, goal≤500, platform≤80), `marketingOptIn` (bool) |
| **workspace** | `name` (string, ≤80) |
| **member** | `role` (but **member collection has no client writes** — server only) |
| **character** | `name` (≤80), `description` (≤2000), `styleId` (enum) |
| **series** | `title` (≤120), `characterIds` (list ≤6), `styleId` (enum) |
| **project** | `title` (≤120), `seriesId`, `characterIds` (≤6), `script` (≤20000), `aspect` (9:16/16:9/1:1), `voiceSettings` (map), `styleId` (enum), `status` (draft/archived only) |
| **scene** | `orderKey` (≤64), `text` (≤1000), `durationSec` (2-30), `backgroundRef`, `characterId` |

---

## Document Access Counts (Cost Control)

Firestore rules allow max **10** document reads per single-document request, **20** for batched writes. Our rules stay well under:

| Rule Path | get() / exists() Calls | Notes |
|-----------|------------------------|-------|
| `isActiveMember(ws)` | 2 (1 member + 1 workspace) | Cached by Firestore rules engine |
| `roleOf(ws)` | 0 additional (reuses `isActiveMember` get) | |
| `canRead(ws)` / `canEdit(ws)` / `isAdminOf(ws)` | 0 additional | |
| Workspace-scoped content reads (characters, series, etc.) | 2 (via `isActiveMember`) | |
| Top-level assets/jobs/ledger (workspace-scoped via field) | 2 (1 resource + 1 member + 1 workspace = 3) | |
| Collection group members | 1 (the member doc itself) | |
| User self-operations | 0 | |

**Maximum per request: 3** (within limits).

---

## Helper Functions Reference

| Function | Purpose | Doc Reads |
|----------|---------|-----------|
| `signedIn()` | `request.auth != null` | 0 |
| `isSelf(uid)` | Caller owns the user doc | 0 |
| `wsPath(ws)` | Build workspace resource path | 0 |
| `memberRef(ws)` | Build member doc reference for caller | 0 |
| `isActiveMember(ws)` | Active member of non-deleted workspace | 2 |
| `roleOf(ws)` | Get caller's role in workspace | 0 (cached) |
| `hasRole(ws, roles[])` | Check role in allowed list | 0 (cached) |
| `canRead(ws)` | viewer+ | 0 (cached) |
| `canEdit(ws)` | editor+ | 0 (cached) |
| `isAdminOf(ws)` | admin/owner | 0 (cached) |
| `workspaceActive(ws)` | Workspace not soft-deleted | 1 |
| `onlyKeys(allowed[])` | Update affects only allowed keys | 0 |
| `createdAtNow()` | `createdAt == request.time` on create | 0 |
| `updatedAtNow()` | `updatedAt == request.time` on update | 0 |
| `createdAtUnchanged()` | `createdAt` immutable on update | 0 |

---

## Limits Constants (Synced from `packages/shared/src/limits.ts`)

All numeric limits are defined as rules functions matching the shared package. Run `npm run gen:rules-fields` and `npm run lint:rules` to verify sync.

| Constant | Rules Function | Value |
|----------|----------------|-------|
| `SCRIPT_MAX_CHARS` | `maxScriptChars()` | 20,000 |
| `NAME_MAX` | `maxNameChars()` | 80 |
| `TITLE_MAX` | `maxTitleChars()` | 120 |
| `SLUG_MAX` | `maxSlugChars()` | 80 |
| `SHORT_TEXT_MAX` | `maxShortTextChars()` | 500 |
| `LONG_TEXT_MAX` | `maxLongTextChars()` | 10,000 |
| `CHARACTER_DESC_MAX` | `maxCharacterDescChars()` | 2,000 |
| `SCENES_MAX` | `maxScenesPerProject()` | 60 |
| `SCENE_TEXT_MAX` | `maxSceneTextChars()` | 1,000 |
| `SCENE_DURATION_SEC_MIN` | `minSceneDurationSec()` | 2 |
| `SCENE_DURATION_SEC_MAX` | `maxSceneDurationSec()` | 30 |
| `EPISODE_DURATION_SEC_MAX` | `maxEpisodeDurationSec()` | 600 |
| `REFERENCE_ASSETS_MAX` | `maxRefAssetsPerChar()` | 8 |
| `EPISODE_CHARACTERS_MAX` | `maxCharsPerEpisode()` | 6 |
| `WORKSPACE_CHARACTERS_MAX` | `maxCharsPerWorkspace()` | 100 |
| `WORKSPACE_SERIES_MAX` | `maxSeriesPerWorkspace()` | 50 |
| `WORKSPACE_PROJECTS_MAX` | `maxProjectsPerWorkspace()` | 500 |
| `JOB_STEPS_MAX` | `maxJobSteps()` | 10 |
| `CREDITS_BALANCE_MAX` | `creditsBalanceMax()` | 10,000,000 |
| `JOB_CREDIT_RESERVE_MAX` | `jobCreditReserveMax()` | 50,000 |
| `TRIAL_CREDITS` | `trialCredits()` | 100 |
| `PAGE_SIZE_MIN` | `pageSizeMin()` | 1 |
| `PAGE_SIZE_MAX` | `pageSizeMax()` | 100 |
| `PAGE_SIZE_DEFAULT` | `pageSizeDefault()` | 20 |
| `CURSOR_MAX` | `cursorMax()` | 512 |
| `AUDIT_DIFF_MAX_BYTES` | `auditDiffMaxBytes()` | 8,192 |
| `IDEMPOTENCY_KEY_MAX` | `idempotencyKeyMax()` | 128 |
| `TRACE_ID_LENGTH` | `traceIdLength()` | 32 |
| `FLAGS_MAX_KEYS` | `flagsMaxKeys()` | 50 |
| `RECORD_MAX_KEYS` | `recordMaxKeys()` | 100 |
| `RECORD_KEY_MAX` | `recordKeyMax()` | 128 |
| `VOICE_SPEED_MIN` | `voiceSpeedMin()` | 50 |
| `VOICE_SPEED_MAX` | `voiceSpeedMax()` | 150 |
| `ORDER_KEY_MAX` | `orderKeyMax()` | 64 |
| `NEGATIVE_CONSTRAINT_MAX` | `negativeConstraintMax()` | 200 |
| `NEGATIVE_CONSTRAINTS_MAX` | `negativeConstraintsMax()` | 10 |
| `PROFILE_COLORS_MAX` | `profileColorsMax()` | 8 |
| `SCHEMA_VERSION_MIN` | `schemaVersionMin()` | 1 |
| `SCHEMA_VERSION_CURRENT` | `schemaVersionCurrent()` | 1 |
| `STRUCTURED_DESC_FIELD_MAX` | `structuredDescFieldMax()` | 500 |

Plan-based limits (`maxConcurrentJobsByPlan`, `maxResolutionByPlan`, `monthlyCreditsByPlan`) are implemented as ternary functions matching `limits.ts` objects.

---

## Decisions Recorded

| ID | Decision | Default | Rationale |
|----|----------|---------|-----------|
| **DEC-001** | Who can delete projects? | **Admin only** | Protects in-progress renders; editors can delete scenes but not whole projects |
| **DEC-002** | Who can delete scenes? | **Editor+** | Scenes are draft content; safe for editors to remove |
| **DEC-003** | Who can read credit ledger? | **Admin only** (owner/admin) | Sensitive billing/accounting data; editors/viewers don't need it |
| **DEC-004** | Member management (invites, role changes) | **Server-only** | Prevents privilege escalation; API routes handle with audit logging |
| **DEC-005** | Job document client access | **Read only** (workspace members) | Costs/lease data in stored doc; client sees `JobPublic` subset via API |
| **DEC-006** | Asset uploads | **Presigned URLs only** | No direct Firestore writes; storage handled server-side |
| **DEC-007** | Waitlist/views in main app | **Denied** (Admin SDK only) | waitlist-validator app has separate rules; main app uses server routes |
| **DEC-008** | Project status client transitions | **draft ↔ archived only** | Queued/rendering/ready/failed are server-managed |
| **DEC-009** | Character profile versions | **Read-only, no client writes** | Immutable, server-created with content hashing |
| **DEC-010** | Collection group members | **Own memberships only** | Enables "my workspaces" query without exposing other users |

---

## Uncovered Collections (Client SDK Access Not Found)

The following collections are accessed **only via Admin SDK** in the codebase. Rules explicitly deny client access. If client access is needed later, add rules and update this list.

| Collection | Accessed By | Current Rules |
|------------|-------------|---------------|
| `auditLogs` | Server (provisioning, admin actions) | Deny all |
| `idempotency` | Server (signup, trial grant, ledger) | Deny all |
| `stripeEvents` | Server (Stripe webhooks) | Deny all |
| `moderationCases` | Server (content moderation pipeline) | Deny all |
| `creditLedger` | Server (credit accounting) | Admin read only |
| `jobs` | Server (job queue, workers) | Member read only |
| `assets` | Server (upload handlers, workers) | Member read only |

---

## Keeping Rules & Schemas in Sync

1. **Source of truth**: `@sameface/shared` package (`packages/shared/src/meta/*`)
   - `server-only-fields.ts` → `SERVER_ONLY_FIELDS` registry
   - `client-writable-fields.ts` → `CLIENT_WRITABLE_FIELDS` registry
   - `limits.ts` → All numeric constants

2. **Generate JSON for tests**: `npm run gen:rules-fields` (outputs to `dist-scripts/`)

3. **Validate sync**: `npm run lint:rules` checks:
   - Rules constants match `limits.ts`
   - All expected collections have match blocks
   - No forbidden patterns (`allow if true`, bare `request.auth`, etc.)
   - Server-only field protection present
   - Document access counts ≤ 3

4. **Run tests**: `npm run test:rules` (starts emulator, runs Vitest matrix)

5. **CI**: Add `check:rules` to CI pipeline (runs gen + lint + tests)

---

## Adding a New Collection

1. Add entity schemas to `@sameface/shared` with `SERVER_ONLY_FIELDS` and `CLIENT_WRITABLE_FIELDS`.
2. Run `npm run gen:rules-fields` to update JSON.
3. Add match block to `firestore.rules` with:
   - Helper functions for access control
   - Explicit `get`, `list`, `create`, `update`, `delete` rules
   - Server-only field blocking
   - Client-writable field allow-list with validation
4. Add row to access matrix in this doc.
5. Add test cases to `rules.test.ts` matrix.
6. Run `npm run check:rules` — must pass.

---

## Waitlist Smoke Test

The **waitlist** and **views** collections are used by the `waitlist-validator` app with its **own rules file** (`waitlist-validator/firestore.rules`). The main app's rules deny client access (Admin SDK only).

**Before deploying rules changes:**
1. Run `npm run test:rules` — all tests green.
2. Deploy to **STAGING** Firebase project only.
3. Test waitlist form submission on staging:
   - Submit email → should succeed (waitlist-validator rules allow)
   - Duplicate email → should show "already on list"
   - Check Firestore: entry created in `waitlist` collection
4. Test page view logging:
   - Visit waitlist page → check `views` collection has entry
5. Deploy to production in quiet hour.
6. Re-run smoke tests on production.

---

## PII Fields Registry

For logging/audit/export compliance, these fields are marked as PII in `@sameface/shared/meta/pii.ts`:

| Entity | PII Fields |
|--------|------------|
| user | id, email, displayName, photoUrl, legal.acceptedAt |
| workspace | billing.stripeCustomerId, billing.subscriptionId |
| member | invitedEmail |
| character | profileVersions.*.referenceAssetIds, structuredDescription.face |
| project | script |
| scene | text |
| asset | storageKey |
| ledger | stripeEventId |
| audit | actor.id, ipTruncated, userAgentFamily |

The structured logger (`apps/web/src/server/logging/logger.ts`) redacts these automatically.