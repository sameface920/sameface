#!/usr/bin/env tsx
/**
 * repair-provision.ts — Repair script for partially-provisioned users.
 *
 * Scans the `users` collection and, for any user document that is missing
 * its workspace, member record, or credit ledger entry, creates the missing
 * documents in an atomic transaction — identical to the first-login path.
 *
 * Usage (dry-run first, always):
 *   npx tsx scripts/repair-provision.ts --dry-run
 *
 * Usage (apply fixes):
 *   FIREBASE_SERVICE_ACCOUNT_JSON='<json>' npx tsx scripts/repair-provision.ts
 *
 * Safety:
 *  - Reads users in pages of 100 to avoid memory spikes.
 *  - Each user is processed in its own transaction — one failure does not
 *    block others.
 *  - Dry-run mode prints what would be done without writing anything.
 *  - Script is idempotent: safe to run multiple times.
 */

import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

// ─── Bootstrap Admin SDK ──────────────────────────────────────────────────────

import fs from "fs";
import path from "path";

if (!process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
  const envCandidates = [
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "apps/web/.env.local"),
  ];
  for (const envPath of envCandidates) {
    if (fs.existsSync(envPath)) {
      try {
        process.loadEnvFile(envPath);
        break;
      } catch {
        // Continue searching
      }
    }
  }
}

const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (!json) {
  console.error(
    "❌  FIREBASE_SERVICE_ACCOUNT_JSON env var is required.\n" +
      "    Export it or place it in apps/web/.env.local."
  );
  process.exit(1);
}

if (getApps().length === 0) {
  initializeApp({ credential: cert(JSON.parse(json)) });
}

const db = getFirestore();
const DRY_RUN = process.argv.includes("--dry-run");

// ─── Helpers ──────────────────────────────────────────────────────────────────

const NOW = FieldValue.serverTimestamp();
const TRIAL_CREDITS = 100;

interface RepairStats {
  scanned: number;
  repaired: number;
  skipped: number;
  errors: number;
}

async function repairUser(
  uid: string,
  data: FirebaseFirestore.DocumentData,
  stats: RepairStats
): Promise<void> {
  const workspaceId = `ws_${uid}`;
  const workspaceRef = db.collection("workspaces").doc(workspaceId);
  const memberRef = workspaceRef.collection("members").doc(uid);

  const [wsSnap, memberSnap] = await Promise.all([
    workspaceRef.get(),
    memberRef.get(),
  ]);

  const needsWorkspace = !wsSnap.exists;
  const needsMember = !memberSnap.exists;

  // Check for a trial ledger entry
  const ledgerSnap = await db
    .collection("creditLedger")
    .where("userId", "==", uid)
    .where("reason", "==", "trial_grant")
    .limit(1)
    .get();
  const needsLedger = ledgerSnap.empty;

  if (!needsWorkspace && !needsMember && !needsLedger) {
    stats.skipped++;
    return;
  }

  const missing: string[] = [
    needsWorkspace && "workspace",
    needsMember && "member",
    needsLedger && "ledger",
  ].filter(Boolean) as string[];

  console.log(`  🔧  ${uid}: missing [${missing.join(", ")}]${DRY_RUN ? " (dry-run)" : ""}`);

  if (DRY_RUN) {
    stats.repaired++;
    return;
  }

  try {
    await db.runTransaction(async (tx) => {
      if (needsWorkspace) {
        const displayName = (data.displayName as string | null) ?? null;
        const email = (data.email as string) ?? uid;
        tx.set(workspaceRef, {
          id: workspaceId,
          name: `${displayName ?? email.split("@")[0]}'s Workspace`,
          slug: `personal-${uid}`,
          ownerId: uid,
          plan: "free",
          memberCount: 1,
          createdAt: NOW,
          updatedAt: NOW,
          schemaVersion: 1,
          _repairedAt: NOW,
        });
      }

      if (needsMember) {
        tx.set(memberRef, {
          userId: uid,
          workspaceId,
          role: "owner",
          joinedAt: NOW,
          updatedAt: NOW,
          schemaVersion: 1,
          _repairedAt: NOW,
        });
      }

      if (needsLedger) {
        const ledgerRef = db.collection("creditLedger").doc();
        tx.set(ledgerRef, {
          userId: uid,
          workspaceId,
          type: "credit",
          amount: TRIAL_CREDITS,
          reason: "trial_grant",
          balanceAfter: TRIAL_CREDITS,
          createdAt: NOW,
          schemaVersion: 1,
          _repairedAt: NOW,
        });
      }

      // Write audit record
      const auditRef = db.collection("auditLogs").doc();
      tx.set(auditRef, {
        actor: "system:repair-script",
        action: "user.repaired",
        targetType: "user",
        targetId: uid,
        metadata: { missing, workspaceId },
        createdAt: NOW,
        schemaVersion: 1,
      });
    });

    stats.repaired++;
  } catch (err) {
    console.error(`  ❌  ${uid}: transaction failed:`, err);
    stats.errors++;
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log(
    `\n🚀  repair-provision.ts — ${DRY_RUN ? "DRY RUN (no writes)" : "LIVE RUN"}\n`
  );

  const stats: RepairStats = { scanned: 0, repaired: 0, skipped: 0, errors: 0 };
  const PAGE_SIZE = 100;
  let lastDoc: FirebaseFirestore.QueryDocumentSnapshot | null = null;

  while (true) {
    let query = db.collection("users").orderBy("__name__").limit(PAGE_SIZE);
    if (lastDoc) query = query.startAfter(lastDoc);

    const page = await query.get();
    if (page.empty) break;

    console.log(`  📄  Processing page of ${page.docs.length} users…`);

    for (const doc of page.docs) {
      stats.scanned++;
      await repairUser(doc.id, doc.data(), stats);
    }

    lastDoc = page.docs[page.docs.length - 1]!;
    if (page.docs.length < PAGE_SIZE) break;
  }

  console.log(`
✅  Done.
   Scanned : ${stats.scanned}
   Repaired: ${stats.repaired}
   Skipped : ${stats.skipped}
   Errors  : ${stats.errors}
${DRY_RUN ? "\n⚠️  This was a dry run. Re-run without --dry-run to apply." : ""}
`);

  process.exit(stats.errors > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
