# @sameface/shared

The single source of truth for every data shape used across the Sameface platform.
Shared by the web app, the Cloud Run worker, Firestore rules tests, and the API.

## Principles

| # | Principle | Detail |
|---|-----------|--------|
| 1 | **One definition** | Each schema exists in exactly one place. No duplication between client and server. |
| 2 | **Zero runtime side effects** | No `z.setErrorMap()`, no `process.env`, no I/O at module level. |
| 3 | **Strict types** | `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `strict: true`. |
| 4 | **Integer money** | Credits and costs are always non-negative integers. No floats in accounting. |
| 5 | **Branded IDs** | `UserId`, `WorkspaceId`, etc. are distinct types at compile time. |
| 6 | **Frozen PII** | PII fields are classified and registered. `redactPii()` is the single redaction path. |
| 7 | **Append-only logs** | Ledger and audit schemas have no update schemas. Create-only. |
| 8 | **Additive migrations** | Add fields before removing. Bump `schemaVersion`. Never rename or reuse field names. |
| 9 | **Immutable versions** | `CharacterProfileVersion` has no update schema. Content-addressed by SHA-256. |
| 10 | **Stable error keys** | `formatZodError()` returns machine keys (e.g. `string.too_long`), never English sentences. |

## Package structure

```
packages/shared/
├── src/
│   ├── enums/           # Roles, plans, statuses, style IDs, aspect ratios
│   ├── limits.ts        # All numeric constants and file size limits
│   ├── primitives/      # IDs, timestamps, strings, money, records, fractional index, pagination
│   ├── errors/          # Error codes, RFC 9457 ProblemDetails, Zod formatter
│   ├── entities/        # 11 entity schemas (user, workspace, member, character, series,
│   │                    #   project, scene, asset, job, ledger, audit)
│   ├── domain/          # Permissions, job state machine, ledger reducer, quote helpers, idempotency
│   ├── meta/            # Server-only, PII, client-writable field registries
│   └── migrations/      # parseDoc() and migration registry
├── tests/
│   ├── primitives/      # ids, strings, money, fractional-index
│   ├── errors/          # Zod formatter
│   ├── entities/        # user, job, audit
│   ├── domain/          # permissions, job-state-machine, ledger-reducer
│   ├── contracts/       # Public API surface contract (export names)
│   └── type-tests/      # Compile-time brand safety
└── scripts/
    ├── gen-dictionary.ts    # Field dictionary with PII/server-only classification
    └── gen-rules-fields.ts  # JSON files for Firestore rules tests
```

## Subpath imports (preferred)

```ts
import { UserDocSchema } from '@sameface/shared/entities';
import { can } from '@sameface/shared/domain';
import { formatZodError } from '@sameface/shared/errors';
import { creditsSchema } from '@sameface/shared/primitives';
import { ROLES } from '@sameface/shared/enums';
import { SCRIPT_MAX_CHARS } from '@sameface/shared/limits';
```

## Entities

| Entity | Firestore path | Key constraints |
|--------|---------------|-----------------|
| `UserDoc` | `users/{uid}` | Server-only: email, flags, legal, timestamps |
| `WorkspaceDoc` | `workspaces/{wsId}` | `reserved ≤ balance` invariant |
| `MemberDoc` | `workspaces/{wsId}/members/{uid}` | Exactly one owner |
| `CharacterDoc` | `characters/{charId}` | Active version pointer |
| `CharacterProfileVersionDoc` | `characters/{charId}/profileVersions/{n}` | **Immutable**. Content-hashed |
| `SeriesDoc` | `series/{seriesId}` | Denormalized `episodeCount` |
| `ProjectDoc` | `projects/{projectId}` | Optimistic concurrency `expectedVersion` |
| `SceneDoc` | `projects/{projectId}/scenes/{sceneId}` | Fractional-index `orderKey` |
| `AssetDoc` | `assets/{assetId}` | Per-type MIME allowlist + size limits |
| `JobDoc` | `jobs/{jobId}` | 5 cross-field invariants (terminal, lease, error, credits) |
| `LedgerEntryDoc` | `workspaces/{wsId}/creditLedger/{id}` | **Append-only**. 4 cross-field refinements |
| `AuditLogDoc` | `auditLogs/{auditId}` | **Append-only**. Tamper-evident SHA-256 chain |

## Domain logic

### Permissions

```ts
import { can, POLICY_MATRIX } from '@sameface/shared/domain';

can('editor', 'content.write'); // → true
can('viewer', 'billing.manage'); // → false
```

### Job state machine

```ts
import { canTransition, creditEffectOf } from '@sameface/shared/domain';

canTransition('running', 'succeeded'); // → true
creditEffectOf('running', 'succeeded'); // → 'commit'
creditEffectOf('running', 'failed'); // → 'release'
```

### Ledger reducer

```ts
import { applyLedger, validateLedger } from '@sameface/shared/domain';

const { balance, reserved } = applyLedger(entries);
const { valid, errors } = validateLedger(entries);
```

### Credit estimates

```ts
import { estimateCredits, DEFAULT_PRICING_CONFIG } from '@sameface/shared/domain';

// All values are CONFIRM WITH FOUNDER
const { total, breakdown } = estimateCredits(project, DEFAULT_PRICING_CONFIG);
```

## Error handling

```ts
import { formatZodError, buildProblemDetails } from '@sameface/shared/errors';

const result = UserDocSchema.safeParse(raw);
if (!result.success) {
  const { fieldErrors } = formatZodError(result.error);
  // { "email": ["string.email"], "displayName": ["string.too_long"] }

  const problem = buildProblemDetails({
    code: 'validation_failed',
    status: 422,
    title: 'Validation Failed',
    fieldErrors,
  });
}
```

## Adding a migration

1. Bump `SCHEMA_VERSION_CURRENT` in `src/limits.ts`
2. Register a migration in `src/migrations/index.ts`:
   ```ts
   MIGRATIONS['user'][1] = (raw) => ({
     ...raw,
     locale: raw['lang'] ?? 'en',
     lang: undefined,
     schemaVersion: 2,
   });
   ```
3. Add a test in `tests/migrations/`

## CI scripts

```bash
# Type-check
npx tsc --noEmit

# Tests (with coverage ≥ 95%)
npx vitest run --coverage

# Field documentation check (fails if any field lacks .describe())
npx tsx scripts/gen-dictionary.ts --check

# Generate Firestore rules test fixtures
npx tsx scripts/gen-rules-fields.ts
```

## Development

```bash
# Install (from monorepo root)
npm install

# Build
npm run build --workspace=packages/shared

# Watch
npm run dev --workspace=packages/shared
```

## Limits requiring founder confirmation

Search for `CONFIRM WITH FOUNDER` in `src/limits.ts` and `src/domain/quote-helpers.ts`
for all values that must be validated with the business before shipping.
