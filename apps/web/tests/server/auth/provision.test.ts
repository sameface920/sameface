/**
 * Unit tests for provision.ts
 *
 * Uses in-memory fake for firebase-admin/firestore and @/lib/firebase/admin
 * so no real Firebase connection is needed.
 *
 * Covers:
 *  - Input normalization helpers: normalizeEmail, sanitizeDisplayName, sanitizePhotoUrl, sanitizeWorkspaceName
 *  - First login with email verified: creates user, workspace, member, ledger, idempotency, 2 audit logs
 *  - First login with unverified email: flags trialPending: true, credits.balance = 0
 *  - First login with waitlist match & attribution fields
 *  - Cryptographic audit log hash chaining (workspace.created.prevHash === user.created.hash)
 *  - Subsequent login: 1-hour lastLoginAt throttle, metadata refresh, no new documents
 *  - Account deleted: throws ProvisionError(ACCOUNT_DELETED, status 403)
 *  - ensureTrialGrant: grants trial credits idempotently when email is later verified
 *  - Bounded retry withContentionRetry
 *  - Stale token rejection: throws ProvisionError(STALE_TOKEN, status 401)
 *  - Input validation: rejects empty/whitespace uid, invalid email
 *  - Schema validation: validates all created docs against @sameface/shared Zod schemas
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  UserDocSchema,
  WorkspaceDocSchema,
  MemberDocSchema,
  LedgerEntryDocSchema,
  AuditLogDocSchema,
} from "@sameface/shared";

// ── Mock firebase-admin/firestore ─────────────────────────────────────────────

type DocData = Record<string, unknown>;

class FakeDocRef {
  data: DocData | null = null;

  constructor(public id: string, public path: string) {}

  collection(name: string) {
    const parentPath = this.path;
    return {
      doc: (id?: string) => {
        const docId = id ?? `auto_${Math.random().toString(36).slice(2)}`;
        return getOrCreateRef(`${parentPath}/${name}/${docId}`);
      },
    };
  }
}

class FakeTransaction {
  sets: Array<{ ref: FakeDocRef; data: DocData }> = [];
  updates: Array<{ ref: FakeDocRef; data: DocData }> = [];

  async get(ref: FakeDocRef) {
    return {
      exists: ref.data !== null && ref.data !== undefined,
      data: () => ref.data,
    };
  }
  set(ref: FakeDocRef, data: DocData) {
    this.sets.push({ ref, data });
    ref.data = data;
  }
  update(ref: FakeDocRef, data: DocData) {
    this.updates.push({ ref, data });
    if (ref.data) {
      Object.assign(ref.data, data);
    }
  }
}

const docRegistry: Record<string, FakeDocRef> = {};
let capturedTx: FakeTransaction | null = null;

function getOrCreateRef(path: string): FakeDocRef {
  if (!docRegistry[path]) {
    docRegistry[path] = new FakeDocRef(path.split("/").pop()!, path);
  }
  return docRegistry[path];
}

const mockDb = {
  collection: (name: string) => ({
    doc: (id?: string) => {
      const docId = id ?? `auto_${Math.random().toString(36).slice(2)}`;
      return getOrCreateRef(`${name}/${docId}`);
    },
  }),
  runTransaction: async (fn: (tx: FakeTransaction) => Promise<unknown>) => {
    const tx = new FakeTransaction();
    capturedTx = tx;
    return await fn(tx);
  },
};

vi.mock("firebase-admin/firestore", () => ({
  FieldValue: {
    serverTimestamp: () => new Date(),
  },
}));

vi.mock("@/lib/firebase/admin", () => ({
  getAdminDb: () => mockDb,
}));

vi.mock("server-only", () => ({}));

// ── Import after mocks are set up ─────────────────────────────────────────────
import {
  ensureUserProvisioned,
  provisionOnFirstLogin,
  ensureTrialGrant,
  ProvisionError,
  normalizeEmail,
  sanitizeDisplayName,
  sanitizePhotoUrl,
  sanitizeWorkspaceName,
  withContentionRetry,
  LAST_LOGIN_THROTTLE_MS,
} from "@/server/auth/provision";

const BASE_INPUT = {
  uid: "user_abc123",
  email: "alice@example.com",
  emailVerified: true,
  authTime: Math.floor(Date.now() / 1000),
  displayName: "Alice Smith",
  photoURL: null,
  clientIp: "192.168.1.100",
};

beforeEach(() => {
  for (const key of Object.keys(docRegistry)) delete docRegistry[key];
  capturedTx = null;
});

// ─── Input Normalization Helpers (Pure) ───────────────────────────────────────

describe("Input normalization helpers", () => {
  it("normalizeEmail trims, lowercases, and validates", () => {
    expect(normalizeEmail("  Alice@Example.COM  ")).toBe("alice@example.com");
    expect(() => normalizeEmail("invalid-email")).toThrow(ProvisionError);
    expect(() => normalizeEmail("@domain.com")).toThrow(ProvisionError);
    expect(() => normalizeEmail("user@")).toThrow(ProvisionError);
  });

  it("sanitizeDisplayName strips zero-width chars and bounds length", () => {
    expect(sanitizeDisplayName("   Bob\u200B\uFEFF Smith   ")).toBe("Bob Smith");
    expect(sanitizeDisplayName("")).toBeUndefined();
    expect(sanitizeDisplayName("   ")).toBeUndefined();
    expect(sanitizeDisplayName(null)).toBeUndefined();
    const longName = "A".repeat(120);
    expect(sanitizeDisplayName(longName)).toHaveLength(80);
  });

  it("sanitizePhotoUrl validates HTTPS protocol and bounds length", () => {
    expect(sanitizePhotoUrl("https://images.example.com/photo.jpg")).toBe(
      "https://images.example.com/photo.jpg"
    );
    expect(sanitizePhotoUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizePhotoUrl("")).toBeUndefined();
    expect(sanitizePhotoUrl(null)).toBeUndefined();
  });

  it("sanitizeWorkspaceName handles edge cases and never leaks email", () => {
    expect(sanitizeWorkspaceName("Alice Smith")).toBe("Alice's workspace");
    expect(sanitizeWorkspaceName("   ")).toBe("My workspace");
    expect(sanitizeWorkspaceName(null)).toBe("My workspace");
    expect(sanitizeWorkspaceName("X")).toBe("My workspace");
    expect(sanitizeWorkspaceName("Bob\u200B")).toBe("Bob's workspace");
  });
});

// ─── First login (verified email) ──────────────────────────────────────────────

describe("ensureUserProvisioned — first login (verified email)", () => {
  it("returns created=true, isNewUser=true, trialGranted=true", async () => {
    const result = await ensureUserProvisioned(BASE_INPUT);
    expect(result.created).toBe(true);
    expect(result.isNewUser).toBe(true);
    expect(result.trialGranted).toBe(true);
    expect(result.userId).toBe("user_abc123");
    expect(result.workspaceId).toBe("ws_user_abc123");
  });

  it("writes 7 documents (user, workspace, member, ledger, idempotency, 2 audit logs)", async () => {
    await ensureUserProvisioned(BASE_INPUT);
    expect(capturedTx!.sets.length).toBe(7);
    expect(capturedTx!.updates.length).toBe(0);
  });

  it("user document complies with UserDocSchema and has expected fields", async () => {
    await ensureUserProvisioned(BASE_INPUT);
    const userSet = capturedTx!.sets.find((s) => s.ref.id === "user_abc123");
    expect(userSet).toBeDefined();

    const parsed = UserDocSchema.parse(userSet!.data);
    expect(parsed.id).toBe("user_abc123");
    expect(parsed.email).toBe("alice@example.com");
    expect(parsed.displayName).toBe("Alice Smith");
    expect(parsed.defaultWorkspaceId).toBe("ws_user_abc123");
    expect(parsed.emailVerified).toBe(true);
    expect(parsed.flags).toEqual({});
    expect(parsed.lastLoginAt).toBeInstanceOf(Date);
    // Raw IP MUST NOT be stored on user document
    expect((userSet!.data as Record<string, unknown>).lastLoginIp).toBeUndefined();
    expect((userSet!.data as Record<string, unknown>).ip).toBeUndefined();
  });

  it("workspace document complies with WorkspaceDocSchema and gets trial credits", async () => {
    await ensureUserProvisioned(BASE_INPUT);
    const wsSet = capturedTx!.sets.find((s) => s.ref.id === "ws_user_abc123");
    expect(wsSet).toBeDefined();

    const parsed = WorkspaceDocSchema.parse(wsSet!.data);
    expect(parsed.id).toBe("ws_user_abc123");
    expect(parsed.name).toBe("Alice's workspace");
    expect(parsed.ownerUid).toBe("user_abc123");
    expect(parsed.plan).toBe("free");
    expect(parsed.credits.balance).toBe(100);
    expect(parsed.limits.maxConcurrentJobs).toBe(1);
    expect(parsed.limits.watermark).toBe(true);
  });

  it("member document complies with MemberDocSchema and role=owner", async () => {
    await ensureUserProvisioned(BASE_INPUT);
    const memberSet = capturedTx!.sets.find(
      (s) => s.ref.path === "workspaces/ws_user_abc123/members/user_abc123"
    );
    expect(memberSet).toBeDefined();

    const parsed = MemberDocSchema.parse(memberSet!.data);
    expect(parsed.uid).toBe("user_abc123");
    expect(parsed.workspaceId).toBe("ws_user_abc123");
    expect(parsed.role).toBe("owner");
    expect(parsed.status).toBe("active");
  });

  it("audit logs form a cryptographic hash chain: wsAudit.prevHash === userAudit.hash", async () => {
    await ensureUserProvisioned(BASE_INPUT);
    const auditSets = capturedTx!.sets.filter((s) => s.ref.path.startsWith("auditLogs/"));
    expect(auditSets.length).toBe(2);

    const userAudit = auditSets.find((s) => s.data.action === "user.created");
    expect(userAudit).toBeDefined();
    const parsedUserAudit = AuditLogDocSchema.parse(userAudit!.data);
    expect(parsedUserAudit.target.id).toBe("user_abc123");
    expect(parsedUserAudit.prevHash).toBeNull();
    expect(parsedUserAudit.ipTruncated).toBe("192.168.1.0"); // Truncated IP!
    expect(parsedUserAudit.hash).toHaveLength(64);

    const wsAudit = auditSets.find((s) => s.data.action === "workspace.created");
    expect(wsAudit).toBeDefined();
    const parsedWsAudit = AuditLogDocSchema.parse(wsAudit!.data);
    expect(parsedWsAudit.target.id).toBe("ws_user_abc123");
    // Cryptographic hash chaining:
    expect(parsedWsAudit.prevHash).toBe(parsedUserAudit.hash);
    expect(parsedWsAudit.hash).toHaveLength(64);
  });
});

// ─── First login with Waitlist match and Attribution ──────────────────────────

describe("ensureUserProvisioned — waitlist match and marketing attribution", () => {
  it("matches waitlist document, sets waitlistMatched flag, and records attribution", async () => {
    // Seed waitlist document
    const waitlistDoc = getOrCreateRef("waitlist/alice@example.com");
    waitlistDoc.data = {
      email: "alice@example.com",
      signedUpAt: new Date("2024-01-01"),
    };

    const result = await ensureUserProvisioned({
      ...BASE_INPUT,
      attribution: {
        utmSource: "twitter",
        utmCampaign: "launch_2026",
        referrer: "https://t.co/xyz",
      },
    });

    expect(result.waitlistMatched).toBe(true);

    const userSet = capturedTx!.sets.find((s) => s.ref.id === "user_abc123");
    const parsedUser = UserDocSchema.parse(userSet!.data);
    expect(parsedUser.flags.waitlistMatched).toBe(true);
    expect(parsedUser.attribution).toEqual({
      utmSource: "twitter",
      utmCampaign: "launch_2026",
      referrer: "https://t.co/xyz",
    });

    // Waitlist doc updated with convertedAt and userId
    const waitlistUpdate = capturedTx!.updates.find(
      (u) => u.ref.path === "waitlist/alice@example.com"
    );
    expect(waitlistUpdate).toBeDefined();
    expect(waitlistUpdate!.data.userId).toBe("user_abc123");
    expect(waitlistUpdate!.data.convertedAt).toBeInstanceOf(Date);
  });
});

// ─── First login (unverified email) ────────────────────────────────────────────

describe("ensureUserProvisioned — unverified email", () => {
  it("withholds trial credits, sets balance to 0, sets flags.trialPending: true", async () => {
    const result = await ensureUserProvisioned({
      ...BASE_INPUT,
      emailVerified: false,
    });

    expect(result.created).toBe(true);
    expect(result.trialGranted).toBe(false);

    const userSet = capturedTx!.sets.find((s) => s.ref.id === "user_abc123");
    const parsedUser = UserDocSchema.parse(userSet!.data);
    expect(parsedUser.flags.trialPending).toBe(true);

    const wsSet = capturedTx!.sets.find((s) => s.ref.id === "ws_user_abc123");
    const parsedWs = WorkspaceDocSchema.parse(wsSet!.data);
    expect(parsedWs.credits.balance).toBe(0);

    const ledgerSet = capturedTx!.sets.find((s) => s.ref.path.startsWith("creditLedger/"));
    expect(ledgerSet).toBeUndefined();
  });
});

// ─── Subsequent login (1-hour throttle) ───────────────────────────────────────

describe("ensureUserProvisioned — subsequent login with 1-hour lastLoginAt throttle", () => {
  it("updates lastLoginAt when last login was more than 1 hour ago", async () => {
    const twoHoursAgo = new Date(Date.now() - 2 * LAST_LOGIN_THROTTLE_MS);
    const ref = getOrCreateRef("users/user_abc123");
    ref.data = {
      id: "user_abc123",
      email: "alice@example.com",
      authProviders: ["google"],
      emailVerified: true,
      lastLoginAt: twoHoursAgo,
    };

    const result = await ensureUserProvisioned(BASE_INPUT);
    expect(result.created).toBe(false);
    expect(result.isNewUser).toBe(false);

    expect(capturedTx!.updates.length).toBe(1);
    const update = capturedTx!.updates[0]!;
    expect(update.ref.id).toBe("user_abc123");
    // lastLoginAt IS updated because > 1 hour
    expect(update.data.lastLoginAt).toBeInstanceOf(Date);
    expect(update.data.lastLoginIp).toBeUndefined();
  });

  it("throttles lastLoginAt (does NOT update it) when last login was less than 1 hour ago", async () => {
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    const ref = getOrCreateRef("users/user_abc123");
    ref.data = {
      id: "user_abc123",
      email: "alice@example.com",
      authProviders: ["google"],
      emailVerified: true,
      lastLoginAt: thirtyMinutesAgo,
    };

    const result = await ensureUserProvisioned(BASE_INPUT);
    expect(result.created).toBe(false);

    expect(capturedTx!.updates.length).toBe(1);
    const update = capturedTx!.updates[0]!;
    // lastLoginAt is NOT present in the update payload
    expect(update.data.lastLoginAt).toBeUndefined();
    // updatedAt is still refreshed
    expect(update.data.updatedAt).toBeInstanceOf(Date);
  });
});

// ─── Account deleted check ────────────────────────────────────────────────────

describe("ensureUserProvisioned — account deleted check", () => {
  it("throws ProvisionError(ACCOUNT_DELETED, status 403) when deletedAt is set", async () => {
    const ref = getOrCreateRef("users/user_abc123");
    ref.data = {
      id: "user_abc123",
      email: "alice@example.com",
      deletedAt: new Date(),
    };

    await expect(ensureUserProvisioned(BASE_INPUT)).rejects.toBeInstanceOf(ProvisionError);
    await expect(ensureUserProvisioned(BASE_INPUT)).rejects.toMatchObject({
      code: "ACCOUNT_DELETED",
      status: 403,
    });
  });
});

// ─── Later trial grant (ensureTrialGrant) ─────────────────────────────────────

describe("ensureTrialGrant — granting pending trial on email verification", () => {
  beforeEach(() => {
    const userRef = getOrCreateRef("users/user_abc123");
    userRef.data = {
      id: "user_abc123",
      email: "alice@example.com",
      flags: { trialPending: true },
    };
    const wsRef = getOrCreateRef("workspaces/ws_user_abc123");
    wsRef.data = {
      id: "ws_user_abc123",
      credits: { balance: 0, reserved: 0 },
    };
  });

  it("grants trial credits and writes ledger entry when trialPending is true", async () => {
    const granted = await ensureTrialGrant("user_abc123");
    expect(granted).toBe(true);

    const ledgerSet = capturedTx!.sets.find((s) => s.ref.path.startsWith("creditLedger/"));
    expect(ledgerSet).toBeDefined();
    const parsedLedger = LedgerEntryDocSchema.parse(ledgerSet!.data);
    expect(parsedLedger.amount).toBe(100);
    expect(parsedLedger.balanceAfter).toBe(100);

    const wsUpdate = capturedTx!.updates.find((u) => u.ref.id === "ws_user_abc123");
    expect(wsUpdate).toBeDefined();
    expect(wsUpdate!.data["credits.balance"]).toBe(100);

    const userUpdate = capturedTx!.updates.find((u) => u.ref.id === "user_abc123");
    expect(userUpdate).toBeDefined();
    expect(userUpdate!.data["flags.trialPending"]).toBe(false);
  });

  it("is idempotent: subsequent calls do not grant twice", async () => {
    await ensureTrialGrant("user_abc123");
    capturedTx = null;

    const secondGrant = await ensureTrialGrant("user_abc123");
    expect(secondGrant).toBe(false);
  });

  it("throws ACCOUNT_DELETED if user has deletedAt", async () => {
    const userRef = getOrCreateRef("users/user_abc123");
    userRef.data = {
      id: "user_abc123",
      deletedAt: new Date(),
      flags: { trialPending: true },
    };

    await expect(ensureTrialGrant("user_abc123")).rejects.toMatchObject({
      code: "ACCOUNT_DELETED",
      status: 403,
    });
  });
});

// ─── Bounded Contention Retry ─────────────────────────────────────────────────

describe("withContentionRetry", () => {
  it("succeeds on first attempt without retrying", async () => {
    const op = vi.fn().mockResolvedValue("success");
    const result = await withContentionRetry(op, 3, 1);
    expect(result).toBe("success");
    expect(op).toHaveBeenCalledTimes(1);
  });

  it("retries on transient failure and returns when subsequent attempt succeeds", async () => {
    let calls = 0;
    const op = vi.fn().mockImplementation(async () => {
      calls++;
      if (calls < 3) throw new Error("contention conflict");
      return "eventual_success";
    });

    const result = await withContentionRetry(op, 3, 1);
    expect(result).toBe("eventual_success");
    expect(calls).toBe(3);
  });

  it("aborts immediately without retrying for non-retryable ProvisionError", async () => {
    const op = vi.fn().mockRejectedValue(
      new ProvisionError("ACCOUNT_DELETED", "Deleted", { status: 403, retryable: false })
    );

    await expect(withContentionRetry(op, 3, 1)).rejects.toMatchObject({
      code: "ACCOUNT_DELETED",
    });
    expect(op).toHaveBeenCalledTimes(1);
  });
});

// ─── Stale token rejection ────────────────────────────────────────────────────

describe("ensureUserProvisioned — stale token rejection", () => {
  it("rejects token older than 5 minutes (MAX_TOKEN_AGE_SECONDS = 300)", async () => {
    const oldAuthTime = Math.floor(Date.now() / 1000) - 360;
    await expect(
      ensureUserProvisioned({ ...BASE_INPUT, authTime: oldAuthTime })
    ).rejects.toMatchObject({
      code: "STALE_TOKEN",
      status: 401,
    });
  });
});

// ─── Input validation ─────────────────────────────────────────────────────────

describe("ensureUserProvisioned — input validation", () => {
  it("throws ProvisionError(INVALID_INPUT, 422) on empty uid", async () => {
    await expect(
      ensureUserProvisioned({ ...BASE_INPUT, uid: "" })
    ).rejects.toMatchObject({ code: "INVALID_INPUT", status: 422 });
  });

  it("throws ProvisionError(INVALID_INPUT, 422) on whitespace uid", async () => {
    await expect(
      ensureUserProvisioned({ ...BASE_INPUT, uid: "   " })
    ).rejects.toMatchObject({ code: "INVALID_INPUT", status: 422 });
  });

  it("throws ProvisionError(INVALID_INPUT, 422) on email without @", async () => {
    await expect(
      ensureUserProvisioned({ ...BASE_INPUT, email: "invalid-email" })
    ).rejects.toMatchObject({ code: "INVALID_INPUT", status: 422 });
  });
});

// ─── Backwards-compatible alias ───────────────────────────────────────────────

describe("provisionOnFirstLogin alias", () => {
  it("is a functional alias for ensureUserProvisioned", async () => {
    const result = await provisionOnFirstLogin(BASE_INPUT);
    expect(result.created).toBe(true);
    expect(result.isNewUser).toBe(true);
  });
});
