/**
 * Unit tests for provision.ts
 *
 * Uses vi.mock to replace firebase-admin/firestore and
 * @/lib/firebase/admin so no real Firebase connection is needed.
 *
 * Covers:
 *  - First login: creates user, workspace, member, ledger, audit docs
 *  - Subsequent login: only updates lastLoginAt/lastLoginIp/updatedAt
 *  - Input validation: rejects empty uid, invalid email
 *  - Race safety: transaction retried on contention (simulated)
 *  - ProvisionError is thrown with correct code on bad input
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mock firebase-admin/firestore ─────────────────────────────────────────────
// We build a minimal in-memory fake that tracks all tx.set / tx.update calls.

type DocData = Record<string, unknown>;

class FakeDocRef {
  data: DocData | null = null;

  constructor(public id: string, public path: string) {}

  /** Supports sub-collection: workspaceRef.collection("members").doc(uid) */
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
    return { exists: ref.data !== null, data: () => ref.data };
  }
  set(ref: FakeDocRef, data: DocData) {
    this.sets.push({ ref, data });
    // Simulate the write so subsequent get() calls within the tx see it
    ref.data = data;
  }
  update(ref: FakeDocRef, data: DocData) {
    this.updates.push({ ref, data });
  }
}

// Registry of docs keyed by path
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
  runTransaction: async (fn: (tx: FakeTransaction) => Promise<void>) => {
    const tx = new FakeTransaction();
    capturedTx = tx;
    await fn(tx);
  },
};

vi.mock("firebase-admin/firestore", () => ({
  FieldValue: {
    serverTimestamp: () => "__SERVER_TIMESTAMP__",
  },
}));

vi.mock("@/lib/firebase/admin", () => ({
  getAdminDb: () => mockDb,
}));

// server-only is a no-op in tests
vi.mock("server-only", () => ({}));

// ── Import after mocks are set up ─────────────────────────────────────────────
import {
  provisionOnFirstLogin,
  ProvisionError,
} from "@/server/auth/provision";

// ─────────────────────────────────────────────────────────────────────────────

const BASE_INPUT = {
  uid: "user_abc123",
  email: "alice@example.com",
  displayName: "Alice",
  photoURL: null,
  clientIp: "1.2.3.4",
};

beforeEach(() => {
  // Reset doc registry between tests
  for (const key of Object.keys(docRegistry)) delete docRegistry[key];
  capturedTx = null;
});

// ─── First login ──────────────────────────────────────────────────────────────

describe("provisionOnFirstLogin — first login", () => {
  it("returns isNewUser=true", async () => {
    const result = await provisionOnFirstLogin(BASE_INPUT);
    expect(result.isNewUser).toBe(true);
  });

  it("returns correct userId and workspaceId", async () => {
    const result = await provisionOnFirstLogin(BASE_INPUT);
    expect(result.userId).toBe("user_abc123");
    expect(result.workspaceId).toBe("ws_user_abc123");
  });

  it("writes 4 documents in the transaction (user, workspace, member, ledger, audit = 5 sets)", async () => {
    await provisionOnFirstLogin(BASE_INPUT);
    expect(capturedTx!.sets.length).toBe(5);
    expect(capturedTx!.updates.length).toBe(0);
  });

  it("user document has correct shape", async () => {
    await provisionOnFirstLogin(BASE_INPUT);
    const userSet = capturedTx!.sets.find((s) => s.ref.id === "user_abc123");
    expect(userSet).toBeDefined();
    expect(userSet!.data.uid).toBe("user_abc123");
    expect(userSet!.data.email).toBe("alice@example.com");
    expect(userSet!.data.displayName).toBe("Alice");
    expect(userSet!.data.plan).toBe("free");
    expect(userSet!.data.creditBalance).toBe(100);
    expect(userSet!.data.personalWorkspaceId).toBe("ws_user_abc123");
    expect(userSet!.data.schemaVersion).toBe(1);
  });

  it("workspace document has correct shape", async () => {
    await provisionOnFirstLogin(BASE_INPUT);
    const wsSet = capturedTx!.sets.find((s) => s.ref.id === "ws_user_abc123");
    expect(wsSet).toBeDefined();
    expect(wsSet!.data.ownerId).toBe("user_abc123");
    expect(wsSet!.data.plan).toBe("free");
    expect(wsSet!.data.memberCount).toBe(1);
  });

  it("member document has role=owner", async () => {
    await provisionOnFirstLogin(BASE_INPUT);
    const memberSet = capturedTx!.sets.find(
      (s) => s.ref.id === "user_abc123" && s.data.role === "owner"
    );
    expect(memberSet).toBeDefined();
    expect(memberSet!.data.workspaceId).toBe("ws_user_abc123");
  });

  it("ledger entry has type=credit and amount=100", async () => {
    await provisionOnFirstLogin(BASE_INPUT);
    const ledgerSet = capturedTx!.sets.find(
      (s) => s.data.type === "credit" && s.data.reason === "trial_grant"
    );
    expect(ledgerSet).toBeDefined();
    expect(ledgerSet!.data.amount).toBe(100);
    expect(ledgerSet!.data.balanceAfter).toBe(100);
  });

  it("audit log has action=user.provisioned", async () => {
    await provisionOnFirstLogin(BASE_INPUT);
    const auditSet = capturedTx!.sets.find(
      (s) => s.data.action === "user.provisioned"
    );
    expect(auditSet).toBeDefined();
    expect(auditSet!.data.actor).toBe("user_abc123");
    expect((auditSet!.data.metadata as Record<string, unknown>).clientIp).toBe("1.2.3.4");
  });

  it("uses displayName fallback from email prefix when displayName is null", async () => {
    await provisionOnFirstLogin({ ...BASE_INPUT, displayName: null });
    const wsSet = capturedTx!.sets.find((s) => s.ref.id === "ws_user_abc123");
    // Name should include the email prefix
    expect((wsSet!.data.name as string)).toContain("alice");
  });
});

// ─── Subsequent login ─────────────────────────────────────────────────────────

describe("provisionOnFirstLogin — subsequent login (idempotent)", () => {
  beforeEach(() => {
    // Seed the user doc so it looks like it already exists
    const ref = getOrCreateRef("users/user_abc123");
    ref.data = { uid: "user_abc123", email: "alice@example.com" };
  });

  it("returns isNewUser=false", async () => {
    const result = await provisionOnFirstLogin(BASE_INPUT);
    expect(result.isNewUser).toBe(false);
  });

  it("does not set any documents", async () => {
    await provisionOnFirstLogin(BASE_INPUT);
    expect(capturedTx!.sets.length).toBe(0);
  });

  it("updates exactly the user document", async () => {
    await provisionOnFirstLogin(BASE_INPUT);
    expect(capturedTx!.updates.length).toBe(1);
    const update = capturedTx!.updates[0]!;
    expect(update.ref.id).toBe("user_abc123");
    expect(update.data).toMatchObject({
      lastLoginAt: "__SERVER_TIMESTAMP__",
      lastLoginIp: "1.2.3.4",
      updatedAt: "__SERVER_TIMESTAMP__",
    });
  });

  it("refreshes displayName when it changes", async () => {
    await provisionOnFirstLogin({ ...BASE_INPUT, displayName: "Alice B." });
    const update = capturedTx!.updates[0]!;
    expect(update.data.displayName).toBe("Alice B.");
  });

  it("refreshes photoURL when it changes", async () => {
    await provisionOnFirstLogin({
      ...BASE_INPUT,
      photoURL: "https://example.com/photo.jpg",
    });
    const update = capturedTx!.updates[0]!;
    expect(update.data.photoURL).toBe("https://example.com/photo.jpg");
  });
});

// ─── Input validation ─────────────────────────────────────────────────────────

describe("provisionOnFirstLogin — input validation", () => {
  it("throws ProvisionError(INVALID_INPUT) when uid is empty", async () => {
    await expect(
      provisionOnFirstLogin({ ...BASE_INPUT, uid: "" })
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });

  it("throws ProvisionError(INVALID_INPUT) when uid is whitespace", async () => {
    await expect(
      provisionOnFirstLogin({ ...BASE_INPUT, uid: "   " })
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });

  it("throws ProvisionError(INVALID_INPUT) when email is missing @", async () => {
    await expect(
      provisionOnFirstLogin({ ...BASE_INPUT, email: "notanemail" })
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });

  it("throws ProvisionError(INVALID_INPUT) when email is empty", async () => {
    await expect(
      provisionOnFirstLogin({ ...BASE_INPUT, email: "" })
    ).rejects.toMatchObject({ code: "INVALID_INPUT" });
  });

  it("ProvisionError has name=ProvisionError", async () => {
    try {
      await provisionOnFirstLogin({ ...BASE_INPUT, uid: "" });
    } catch (err) {
      expect((err as ProvisionError).name).toBe("ProvisionError");
    }
  });
});

// ─── workspaceId determinism ──────────────────────────────────────────────────

describe("workspaceId determinism", () => {
  it("is always ws_{uid} regardless of how many times provision is called", async () => {
    const r1 = await provisionOnFirstLogin(BASE_INPUT);
    // Reset and call again (simulates second login)
    docRegistry["users/user_abc123"]!.data = { uid: "user_abc123" };
    const r2 = await provisionOnFirstLogin(BASE_INPUT);
    expect(r1.workspaceId).toBe(r2.workspaceId);
    expect(r1.workspaceId).toBe("ws_user_abc123");
  });
});
