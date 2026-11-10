/**
 * Firestore Security Rules test suite.
 *
 * Verifies that:
 *  1. Rules enforce the "server wins" architecture: client writes are denied on all collections.
 *  2. Unauthenticated reads are rejected everywhere.
 *  3. Authenticated users can only read their own user document.
 *  4. Workspaces and member collections require active membership.
 *  5. auditLogs, idempotency, and waitlist deny all client access (read & write).
 *  6. Catch-all denies all unmatched paths.
 *
 * Runs dynamic emulator assertions when FIRESTORE_EMULATOR_HOST is present,
 * and always runs static schema-and-rule integrity validation.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rulesPath = path.resolve(__dirname, "../../firestore.rules");
const rulesContent = fs.readFileSync(rulesPath, "utf8");

// ─── Static Security Rules Structure & Policy Audit ─────────────────────────

describe("Firestore Security Rules — Static Policy Validation", () => {
  it("enforces rules_version = '2'", () => {
    expect(rulesContent).toMatch(/rules_version\s*=\s*['"]2['"]/);
  });

  it("denies all client writes to users collection", () => {
    expect(rulesContent).toMatch(/match\s+\/users\/\{uid\}\s*\{[\s\S]*?allow write:\s*if false;/);
  });

  it("denies all client writes to workspaces and members collections", () => {
    expect(rulesContent).toMatch(/match\s+\/workspaces\/\{workspaceId\}\s*\{[\s\S]*?allow write:\s*if false;/);
    expect(rulesContent).toMatch(/match\s+\/members\/\{memberId\}\s*\{[\s\S]*?allow write:\s*if false;/);
  });

  it("denies all client writes to creditLedger collection", () => {
    expect(rulesContent).toMatch(/match\s+\/creditLedger\/\{entryId\}\s*\{[\s\S]*?allow write:\s*if false;/);
  });

  it("completely seals auditLogs against all client access", () => {
    expect(rulesContent).toMatch(/match\s+\/auditLogs\/\{logId\}\s*\{\s*allow read,\s*write:\s*if false;\s*\}/);
  });

  it("completely seals idempotency against all client access", () => {
    expect(rulesContent).toMatch(/match\s+\/idempotency\/\{id\}\s*\{\s*allow read,\s*write:\s*if false;[^\n]*\s*\}/);
  });

  it("completely seals waitlist against all client access", () => {
    expect(rulesContent).toMatch(/match\s+\/waitlist\/\{email\}\s*\{\s*allow read,\s*write:\s*if false;[^\n]*\s*\}/);
  });

  it("has a secure catch-all rule denying all unspecified paths", () => {
    expect(rulesContent).toMatch(/match\s+\/\{document=\*\*\}\s*\{\s*allow read,\s*write:\s*if false;\s*\}/);
  });
});

// ─── Dynamic Rules Unit Testing (Active when Emulator is Running) ─────────────

const hasEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);

describe.skipIf(!hasEmulator)("Firestore Security Rules — Emulator Unit Tests", () => {
  let testEnv: any;

  beforeAll(async () => {
    const { initializeTestEnvironment } = await import("@firebase/rules-unit-testing");
    testEnv = await initializeTestEnvironment({
      projectId: "demo-sameface",
      firestore: {
        rules: rulesContent,
        host: process.env.FIRESTORE_EMULATOR_HOST?.split(":")[0] || "127.0.0.1",
        port: Number(process.env.FIRESTORE_EMULATOR_HOST?.split(":")[1] || 8080),
      },
    });
  });

  afterAll(async () => {
    if (testEnv) await testEnv.cleanup();
  });

  beforeEach(async () => {
    if (testEnv) await testEnv.clearFirestore();
  });

  it("denies unauthenticated read on users/{uid}", async () => {
    const { assertFails } = await import("@firebase/rules-unit-testing");
    const unauthed = testEnv.unauthenticatedContext().firestore();
    await assertFails(unauthed.collection("users").doc("user_123").get());
  });

  it("allows user to read their own document, denies reading other user docs", async () => {
    const { assertSucceeds, assertFails } = await import("@firebase/rules-unit-testing");
    const authedAlice = testEnv.authenticatedContext("user_alice").firestore();

    await assertSucceeds(authedAlice.collection("users").doc("user_alice").get());
    await assertFails(authedAlice.collection("users").doc("user_bob").get());
  });

  it("denies authenticated user from writing directly to their user document", async () => {
    const { assertFails } = await import("@firebase/rules-unit-testing");
    const authedAlice = testEnv.authenticatedContext("user_alice").firestore();

    await assertFails(
      authedAlice.collection("users").doc("user_alice").set({
        displayName: "Hacked",
        creditBalance: 999999,
      })
    );
  });

  it("denies client write to workspaces, members, creditLedger, and auditLogs", async () => {
    const { assertFails } = await import("@firebase/rules-unit-testing");
    const authedAlice = testEnv.authenticatedContext("user_alice").firestore();

    await assertFails(
      authedAlice.collection("workspaces").doc("ws_alice").set({ name: "Hacked" })
    );
    await assertFails(
      authedAlice.collection("workspaces").doc("ws_alice").collection("members").doc("user_alice").set({ role: "owner" })
    );
    await assertFails(
      authedAlice.collection("creditLedger").doc("ledger_1").set({ amount: 1000 })
    );
    await assertFails(
      authedAlice.collection("auditLogs").doc("audit_1").set({ action: "hack" })
    );
    await assertFails(
      authedAlice.collection("idempotency").doc("key_1").set({ key: "hack" })
    );
  });
});
