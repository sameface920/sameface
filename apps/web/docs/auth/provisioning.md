# Provisioning on First Login

**Status:** Implemented  
**Location:** `src/server/auth/provision.ts`

---

## Overview

When a user signs in to Sameface for the first time, the server
automatically creates four linked Firestore documents in a **single atomic
transaction**:

| Document | Collection | Key fields |
|---|---|---|
| User profile | `users/{uid}` | email, plan, creditBalance, personalWorkspaceId |
| Personal workspace | `workspaces/ws_{uid}` | name, slug, ownerId, plan |
| Owner membership | `workspaces/ws_{uid}/members/{uid}` | role=owner |
| Trial credit ledger | `creditLedger/{auto}` | type=credit, amount=100, reason=trial_grant |
| Audit log | `auditLogs/{auto}` | action=user.provisioned |

Every subsequent login is a **safe no-op** — only `lastLoginAt`,
`lastLoginIp`, `displayName`, and `photoURL` are refreshed.

---

## Architecture

```
Browser                   Next.js Server              Firestore
  │                            │                          │
  │  POST /api/auth/session    │                          │
  │  { idToken }               │                          │
  │──────────────────────────▶│                          │
  │                            │ verifyIdToken()          │
  │                            │ checkRevoked=true        │
  │                            │                          │
  │                            │ createSessionCookie()    │
  │                            │                          │
  │                            │ provisionOnFirstLogin()  │
  │                            │──────── runTransaction ─▶│
  │                            │         ┌──────────────┐ │
  │                            │         │ get(userRef) │ │
  │                            │         │  exists?     │ │
  │                            │         │  no → set 5  │ │
  │                            │         │  yes → update│ │
  │                            │         └──────────────┘ │
  │                            │◀─────── commit ──────────│
  │  200 { ok, isNewUser }     │                          │
  │◀──────────────────────────│                          │
  │  Set-Cookie: __sf_session  │                          │
```

---

## Idempotency & Race Safety

The `userRef.exists` check is **inside** the transaction, not before it.
This means:

- If two requests for the same `uid` arrive simultaneously (e.g., two
  browser tabs signing in at once), Firestore serialises them. The first
  transaction creates the documents; the second reads `exists=true` and
  becomes a no-op update — no duplicate data is ever written.
- If the transaction is aborted by Firestore (e.g., contention), it is
  automatically retried up to 5 times with exponential backoff.

---

## Security

| Layer | Mechanism |
|---|---|
| Token verification | `verifyIdToken(token, checkRevoked=true)` — rejects expired, forged, or revoked tokens |
| Session cookie | HttpOnly, Secure (prod), SameSite=Lax, 5-day expiry |
| Rate limiting | 10 req/min per IP (token bucket) |
| Server-only | `import "server-only"` prevents Admin SDK from being bundled client-side |
| Firestore rules | All writes are Admin SDK (bypass rules); client SDK is read-only |

---

## Environment Variables

| Variable | Where | Required |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Vercel env / `.env.local` | ✅ |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Vercel env / `.env.local` | ✅ |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Vercel env / `.env.local` | ✅ |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Vercel env / `.env.local` | ✅ |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Vercel env / `.env.local` | ✅ |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Vercel env / `.env.local` | ✅ |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Vercel secret | ✅ (or use ADC) |

Copy `.env.local.example` → `.env.local` and fill in your project values.
Never commit real credentials.

---

## Session Flow (client-side)

```ts
// 1. Sign in with Firebase client SDK
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { getClientAuth } from "@/lib/firebase/client";

const credential = await signInWithPopup(getClientAuth(), new GoogleAuthProvider());
const idToken = await credential.user.getIdToken();

// 2. Exchange for server session cookie
const res = await fetch("/api/auth/session", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ idToken }),
});
const { isNewUser } = await res.json();

// 3. Redirect based on whether this is a new user
if (isNewUser) router.push("/onboarding");
else router.push("/dashboard");
```

---

## Logout

```ts
await fetch("/api/auth/logout", { method: "DELETE" });
router.push("/login");
```

The server revokes the Firebase refresh token before clearing the cookie,
so a captured session cookie cannot be replayed.

---

## Repair Script

If a deployment incident causes partial writes (e.g., workspace created but
member record missing), run the repair script:

```bash
# Always dry-run first
FIREBASE_SERVICE_ACCOUNT_JSON='...' \
  npx tsx apps/web/scripts/repair-provision.ts --dry-run

# Apply fixes
FIREBASE_SERVICE_ACCOUNT_JSON='...' \
  npx tsx apps/web/scripts/repair-provision.ts
```

The script is idempotent — safe to run multiple times.

---

## Testing

```bash
# Unit tests (no emulator needed)
npm test --workspace=apps/web

# With coverage
npm run test:coverage --workspace=apps/web
```

Test suites:
- `tests/server/auth/provision.test.ts` — 18 cases covering first login,
  subsequent login, input validation, document shapes, and workspaceId
  determinism.
- `tests/server/auth/rate-limiter.test.ts` — 6 cases covering burst
  limits, key isolation, time-based refill, and prune.

---

## Production Checklist

- [ ] Firebase project created and billing enabled
- [ ] Firestore database created in production mode
- [ ] `firestore.rules` deployed: `firebase deploy --only firestore:rules`
- [ ] All `NEXT_PUBLIC_*` vars set in Vercel project settings
- [ ] `FIREBASE_SERVICE_ACCOUNT_JSON` added as a Vercel secret
- [ ] Rate limiter upgraded to Upstash Redis for multi-instance deployments
- [ ] Alert set on `auditLogs` collection size (unexpected growth = bug)
