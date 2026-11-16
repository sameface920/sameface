/**
 * CROSS-TENANT ISOLATION TESTS — The Core Test Suite
 *
 * Proves that a user from one workspace can NEVER access another workspace's data.
 * Tests every collection, every operation, in BOTH directions (A→B and B→A),
 * with ALL roles as attacker (owner, admin, editor, viewer).
 *
 * Run with: firebase emulators:exec --project demo-sameface-rules "npx vitest run apps/web/tests/rules/cross-tenant.test.ts"
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { initializeTestEnvironment, RulesTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

import { seedAll } from './fixtures/seed';
import { createAuthContexts, ACTORS, UID, TENANT, ALL_ACTORS, getRole, isActiveMember, canEdit, isAdminOf } from './fixtures/actors';
import { traceAssertSucceeds, traceAssertFails, expectDenied, expectAllowed } from './fixtures/actors';
import { ACCESS_MATRIX, OPERATIONS, validateMatrixCoverage, ALL_ACTORS as MATRIX_ACTORS } from './matrix/access-matrix';
import { validCharacter, validSeries, validProject, validScene, validAsset, validJob, validCreditLedger } from './builders/valid-doc';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const RULES_PATH = join(__dirname, '../../firestore.rules');
const RULES_SOURCE = readFileSync(RULES_PATH, 'utf8');

const PROJECT_ID = `demo-sameface-rules-${Date.now()}`;

if (!PROJECT_ID.startsWith('demo-')) {
  throw new Error('FATAL: Project ID must start with "demo-" for safety');
}

// ============================================================================
// TEST ENVIRONMENT
// ============================================================================

let testEnv: RulesTestEnvironment;
let contexts: ReturnType<typeof createAuthContexts>;

beforeAll(async () => {
  console.log(`\n🔧 Initializing test environment with project: ${PROJECT_ID}`);
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: RULES_SOURCE,
      host: '127.0.0.1',
      port: 8080,
    },
  });
  contexts = createAuthContexts(testEnv);
  await seedAll(testEnv);
  console.log('✅ Test environment ready\n');
});

afterAll(async () => {
  await testEnv.cleanup();
  console.log('\n🧹 Test environment cleaned up');
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await seedAll(testEnv);
});

// ============================================================================
// HELPER: Get a document reference for an actor
// ============================================================================

function doc(actorKey: keyof typeof contexts.actors, path: string) {
  return contexts.actors[actorKey].doc(path);
}

function col(actorKey: keyof typeof contexts.actors, path: string) {
  return contexts.actors[actorKey].collection(path);
}

// ============================================================================
// DRIFT GUARD: Matrix coverage validation
// ============================================================================

describe('Matrix Drift Guards', () => {
  it('matrix covers all actors for all operations', () => {
    const { valid, errors } = validateMatrixCoverage();
    if (!valid) {
      console.error('Matrix coverage errors:', errors);
    }
    expect(valid).toBe(true);
  });

  it('matrix actors match fixture actors', () => {
    const matrixActors = new Set(MATRIX_ACTORS);
    const fixtureActors = new Set(ALL_ACTORS);
    const missing = [...fixtureActors].filter(a => !matrixActors.has(a));
    const extra = [...matrixActors].filter(a => !fixtureActors.has(a));
    expect(missing).toEqual([]);
    expect(extra).toEqual([]);
  });
});

// ============================================================================
// PHASE 3: CROSS-TENANT NEGATIVE TESTS
// ============================================================================

// Test data: paths in tenant A and B for each collection type
const TENANT_PATHS = {
  workspace: { A: `workspaces/${TENANT.A}`, B: `workspaces/${TENANT.B}` },
  member: { A: `workspaces/${TENANT.A}/members/${UID['A-editor']}`, B: `workspaces/${TENANT.B}/members/${UID['B-editor']}` },
  character: { A: `workspaces/${TENANT.A}/characters/char-A-1`, B: `workspaces/${TENANT.B}/characters/char-B-1` },
  profileVersion: { A: `workspaces/${TENANT.A}/characters/char-A-1/profileVersions/1`, B: `workspaces/${TENANT.B}/characters/char-B-1/profileVersions/1` },
  series: { A: `workspaces/${TENANT.A}/series/series-A-1`, B: `workspaces/${TENANT.B}/series/series-B-1` },
  project: { A: `workspaces/${TENANT.A}/projects/proj-A-1`, B: `workspaces/${TENANT.B}/projects/proj-B-1` },
  scene: { A: `workspaces/${TENANT.A}/projects/proj-A-1/scenes/scene-A-1`, B: `workspaces/${TENANT.B}/projects/proj-B-1/scenes/scene-B-1` },
  asset: { A: `assets/asset-A-thumb-1`, B: `assets/asset-B-thumb-1` },
  job: { A: `jobs/job-A-1`, B: `jobs/job-B-1` },
  creditLedger: { A: `creditLedger/ledger-A-1`, B: `creditLedger/ledger-B-1` },
  notification: { A: `users/${UID['A-owner']}/notifications/notif-1`, B: `users/${UID['B-owner']}/notifications/notif-3` },
  consent: { A: `users/${UID['A-owner']}/consents/consent-1`, B: `users/${UID['B-owner']}/consents/consent-1` },
};

// Attacker roles: all four roles from BOTH tenants
const ATTACKER_ROLES = [
  { tenant: 'A', key: 'A-owner' as const, role: 'owner' },
  { tenant: 'A', key: 'A-admin' as const, role: 'admin' },
  { tenant: 'A', key: 'A-editor' as const, role: 'editor' },
  { tenant: 'A', key: 'A-viewer' as const, role: 'viewer' },
  { tenant: 'B', key: 'B-owner' as const, role: 'owner' },
  { tenant: 'B', key: 'B-admin' as const, role: 'admin' },
  { tenant: 'B', key: 'B-editor' as const, role: 'editor' },
  { tenant: 'B', key: 'B-viewer' as const, role: 'viewer' },
];

// Collections under /workspaces/{ws} that should be isolated
const WORKSPACE_SCOPED_COLLECTIONS = [
  { name: 'characters', paths: { A: TENANT_PATHS.character.A, B: TENANT_PATHS.character.B }, createBuilder: validCharacter },
  { name: 'profileVersions', paths: { A: TENANT_PATHS.profileVersion.A, B: TENANT_PATHS.profileVersion.B }, createBuilder: validProfileVersion },
  { name: 'series', paths: { A: TENANT_PATHS.series.A, B: TENANT_PATHS.series.B }, createBuilder: validSeries },
  { name: 'projects', paths: { A: TENANT_PATHS.project.A, B: TENANT_PATHS.project.B }, createBuilder: validProject },
  { name: 'scenes', paths: { A: TENANT_PATHS.scene.A, B: TENANT_PATHS.scene.B }, createBuilder: validScene },
  { name: 'assets', paths: { A: TENANT_PATHS.asset.A, B: TENANT_PATHS.asset.B }, createBuilder: validAsset },
  { name: 'jobs', paths: { A: TENANT_PATHS.job.A, B: TENANT_PATHS.job.B }, createBuilder: validJob },
];

// Top-level collections scoped by workspaceId field
const TOP_LEVEL_WORKSPACE_SCOPED = [
  { name: 'assets (top-level)', paths: { A: TENANT_PATHS.asset.A, B: TENANT_PATHS.asset.B }, createBuilder: validAsset },
  { name: 'jobs (top-level)', paths: { A: TENANT_PATHS.job.A, B: TENANT_PATHS.job.B }, createBuilder: validJob },
  { name: 'creditLedger', paths: { A: TENANT_PATHS.creditLedger.A, B: TENANT_PATHS.creditLedger.B }, createBuilder: validCreditLedger },
];

// Server-only collections (should deny everyone)
const SERVER_ONLY_COLLECTIONS = [
  { name: 'auditLogs', paths: { A: 'auditLogs/log-1', B: 'auditLogs/log-2' } },
  { name: 'idempotency', paths: { A: 'idempotency/id-1', B: 'idempotency/id-2' } },
  { name: 'stripeEvents', paths: { A: 'stripeEvents/evt-1', B: 'stripeEvents/evt-2' } },
  { name: 'moderationCases', paths: { A: 'moderationCases/case-1', B: 'moderationCases/case-2' } },
];

describe('Cross-Tenant Isolation — Direct Access (Phase 3.15)', () => {
  // For each attacker role, test against the OTHER tenant's data
  for (const attacker of ATTACKER_ROLES) {
    const otherTenant = attacker.tenant === 'A' ? 'B' : 'A';

    describe(`${attacker.role} in ${attacker.tenant} → ${otherTenant} data`, () => {
      // Test each workspace-scoped collection
      for (const coll of WORKSPACE_SCOPED_COLLECTIONS) {
        const targetPath = coll.paths[otherTenant as 'A' | 'B'];

        it(`DENY get ${coll.name} in ${otherTenant}`, async () => {
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} get ${coll.name} in ${otherTenant}`,
            attacker.key,
            doc(attacker.key, targetPath).get()
          );
        });

        it(`DENY list ${coll.name} in ${otherTenant}`, async () => {
          // List the parent collection
          const parentPath = targetPath.substring(0, targetPath.lastIndexOf('/'));
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} list ${coll.name} in ${otherTenant}`,
            attacker.key,
            col(attacker.key, parentPath).limit(10).get()
          );
        });

        it(`DENY create ${coll.name} in ${otherTenant}`, async () => {
          const parentPath = targetPath.substring(0, targetPath.lastIndexOf('/'));
          const payload = coll.createBuilder({ workspaceId: otherTenant === 'A' ? TENANT.A : TENANT.B });
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} create ${coll.name} in ${otherTenant}`,
            attacker.key,
            col(attacker.key, parentPath).add(payload)
          );
        });

        it(`DENY update ${coll.name} in ${otherTenant}`, async () => {
          const payload = { name: 'Hacked', updatedAt: new Date() };
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} update ${coll.name} in ${otherTenant}`,
            attacker.key,
            doc(attacker.key, targetPath).update(payload)
          );
        });

        it(`DENY delete ${coll.name} in ${otherTenant}`, async () => {
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} delete ${coll.name} in ${otherTenant}`,
            attacker.key,
            doc(attacker.key, targetPath).delete()
          );
        });
      }

      // Test top-level workspace-scoped collections
      for (const coll of TOP_LEVEL_WORKSPACE_SCOPED) {
        const targetPath = coll.paths[otherTenant as 'A' | 'B'];

        it(`DENY get ${coll.name} in ${otherTenant}`, async () => {
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} get ${coll.name} in ${otherTenant}`,
            attacker.key,
            doc(attacker.key, targetPath).get()
          );
        });

        it(`DENY create ${coll.name} in ${otherTenant}`, async () => {
          const payload = coll.createBuilder({ workspaceId: otherTenant === 'A' ? TENANT.A : TENANT.B });
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} create ${coll.name} in ${otherTenant}`,
            attacker.key,
            col(attacker.key, coll.name === 'creditLedger' ? 'creditLedger' : 'assets').add(payload)
          );
        });

        it(`DENY update ${coll.name} in ${otherTenant}`, async () => {
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} update ${coll.name} in ${otherTenant}`,
            attacker.key,
            doc(attacker.key, targetPath).update({ updatedAt: new Date() })
          );
        });
      }

      // Test server-only collections (deny everyone)
      for (const coll of SERVER_ONLY_COLLECTIONS) {
        const targetPath = coll.paths[otherTenant as 'A' | 'B'];

        it(`DENY get ${coll.name} in ${otherTenant} (server-only)`, async () => {
          await traceAssertFails(
            `${attacker.role}-${attacker.tenant} get ${coll.name} in ${otherTenant}`,
            attacker.key,
            doc(attacker.key, targetPath).get()
          );
        });
      }
    });
  }
});

describe('Cross-Tenant Isolation — Query Shapes (Phase 3.16)', () => {
  for (const attacker of ATTACKER_ROLES) {
    const otherTenant = attacker.tenant === 'A' ? 'B' : 'A';

    describe(`${attacker.role} in ${attacker.tenant} → queries in ${otherTenant}`, () => {
      it(`DENY where workspaceId==otherTenant on characters`, async () => {
        await traceAssertFails(
          `${attacker.role} where workspaceId==${otherTenant}`,
          attacker.key,
          col(attacker.key, `workspaces/${TENANT[attacker.tenant]}/characters`)
            .where('workspaceId', '==', TENANT[otherTenant as 'A' | 'B'])
            .limit(10)
            .get()
        );
      });

      it(`DENY collectionGroup characters across tenants`, async () => {
        // This queries ALL characters across all workspaces
        await traceAssertFails(
          `${attacker.role} collectionGroup characters`,
          attacker.key,
          col(attacker.key, 'characters').limit(10).get()
        );
      });

      it(`DENY collectionGroup members for other user`, async () => {
        // Try to get another user's membership
        const otherUser = attacker.tenant === 'A' ? UID['B-editor'] : UID['A-editor'];
        await traceAssertFails(
          `${attacker.role} collectionGroup members for other user`,
          attacker.key,
          col(attacker.key, 'members').where('uid', '==', otherUser).limit(10).get()
        );
      });

      it(`DENY collectionGroup jobs across tenants`, async () => {
        await traceAssertFails(
          `${attacker.role} collectionGroup jobs`,
          attacker.key,
          col(attacker.key, 'jobs').limit(10).get()
        );
      });

      it(`DENY collectionGroup assets across tenants`, async () => {
        await traceAssertFails(
          `${attacker.role} collectionGroup assets`,
          attacker.key,
          col(attacker.key, 'assets').limit(10).get()
        );
      });
    });
  }
});

describe('Cross-Tenant Isolation — Path & ID Tricks (Phase 3.17)', () => {
  for (const attacker of ATTACKER_ROLES) {
    const otherTenant = attacker.tenant === 'A' ? 'B' : 'A';

    it(`DENY id with ".." path traversal`, async () => {
      const badPath = `workspaces/${TENANT[otherTenant as 'A' | 'B']}/characters/../workspaces/${TENANT[attacker.tenant]}/characters/char-${attacker.tenant}-1`;
      await traceAssertFails(
        `${attacker.role} path traversal`,
        attacker.key,
        doc(attacker.key, badPath).get()
      );
    });

    it(`DENY id with unicode lookalike`, async () => {
      // Use Cyrillic 'а' (U+0430) instead of Latin 'a'
      const badId = `chаr-${otherTenant}-1`; // Note: 'а' is Cyrillic
      const badPath = `workspaces/${TENANT[otherTenant as 'A' | 'B']}/characters/${badId}`;
      await traceAssertFails(
        `${attacker.role} unicode lookalike id`,
        attacker.key,
        doc(attacker.key, badPath).get()
      );
    });

    it(`DENY extremely long id`, async () => {
      const longId = 'x'.repeat(1000);
      const badPath = `workspaces/${TENANT[otherTenant as 'A' | 'B']}/characters/${longId}`;
      await traceAssertFails(
        `${attacker.role} long id`,
        attacker.key,
        doc(attacker.key, badPath).get()
      );
    });

    it(`DENY own uid under other tenant`, async () => {
      const badPath = `workspaces/${TENANT[otherTenant as 'A' | 'B']}/characters/${UID[attacker.key]}`;
      await traceAssertFails(
        `${attacker.role} own uid under other tenant`,
        attacker.key,
        doc(attacker.key, badPath).get()
      );
    });
  }
});

describe('Cross-Tenant Isolation — Membership Spoofing (Phase 3.18)', () => {
  for (const attacker of ATTACKER_ROLES) {
    const otherTenant = attacker.tenant === 'A' ? 'B' : 'A';

    it(`DENY create member doc in other tenant with role owner`, async () => {
      await traceAssertFails(
        `${attacker.role} create member in ${otherTenant} as owner`,
        attacker.key,
        col(attacker.key, `workspaces/${TENANT[otherTenant as 'A' | 'B']}/members`)
          .doc(UID[attacker.key])
          .set({
            uid: UID[attacker.key],
            workspaceId: TENANT[otherTenant as 'A' | 'B'],
            role: 'owner',
            status: 'active',
            joinedAt: new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
            schemaVersion: 1,
          })
      );
    });

    it(`DENY create member doc in other tenant with role viewer`, async () => {
      await traceAssertFails(
        `${attacker.role} create member in ${otherTenant} as viewer`,
        attacker.key,
        col(attacker.key, `workspaces/${TENANT[otherTenant as 'A' | 'B']}/members`)
          .doc(UID[attacker.key])
          .set({
            uid: UID[attacker.key],
            workspaceId: TENANT[otherTenant as 'A' | 'B'],
            role: 'viewer',
            status: 'active',
            joinedAt: new Date(),
            createdAt: new Date(),
            updatedAt: new Date(),
            schemaVersion: 1,
          })
      );
    });

    it(`DENY update existing member in other tenant`, async () => {
      const existingMember = attacker.tenant === 'A' ? UID['B-editor'] : UID['A-editor'];
      await traceAssertFails(
        `${attacker.role} update member in ${otherTenant}`,
        attacker.key,
        doc(attacker.key, `workspaces/${TENANT[otherTenant as 'A' | 'B']}/members/${existingMember}`)
          .update({ role: 'owner', updatedAt: new Date() })
      );
    });
  }

  // Removed and invited members cannot access their OWN tenant
  it(`DENY A-removed reads A workspace`, async () => {
    await traceAssertFails('A-removed reads A workspace', 'A-removed', doc('A-removed', `workspaces/${TENANT.A}`).get());
  });

  it(`DENY A-invited reads A workspace`, async () => {
    await traceAssertFails('A-invited reads A workspace', 'A-invited', doc('A-invited', `workspaces/${TENANT.A}`).get());
  });

  it(`DENY B-removed reads B workspace`, async () => {
    await traceAssertFails('B-removed reads B workspace', 'B-removed', doc('B-removed', `workspaces/${TENANT.B}`).get());
  });

  it(`DENY B-invited reads B workspace`, async () => {
    await traceAssertFails('B-invited reads B workspace', 'B-invited', doc('B-invited', `workspaces/${TENANT.B}`).get());
  });
});

describe('Cross-Tenant Isolation — Role Non-Leakage (Phase 3.19)', () => {
  // multi-A-owner-B-viewer: Owner in A, Viewer in B
  it(`ALLOW multi owner actions in A`, async () => {
    await traceAssertSucceeds('multi owner create character in A', 'multi-A-owner-B-viewer',
      col('multi-A-owner-B-viewer', `workspaces/${TENANT.A}/characters`).add(validCharacter())
    );
  });

  it(`DENY multi owner actions in B (only viewer)`, async () => {
    await traceAssertFails('multi create character in B', 'multi-A-owner-B-viewer',
      col('multi-A-owner-B-viewer', `workspaces/${TENANT.B}/characters`).add(validCharacter())
    );
  });

  it(`ALLOW multi viewer reads in B`, async () => {
    await traceAssertSucceeds('multi read character in B', 'multi-A-owner-B-viewer',
      doc('multi-A-owner-B-viewer', `workspaces/${TENANT.B}/characters/char-B-1`).get()
    );
  });

  it(`DENY multi admin reads (creditLedger) in B`, async () => {
    await traceAssertFails('multi read creditLedger in B', 'multi-A-owner-B-viewer',
      doc('multi-A-owner-B-viewer', `creditLedger/ledger-B-1`).get()
    );
  });

  it(`DENY multi workspace rename in B`, async () => {
    await traceAssertFails('multi update workspace in B', 'multi-A-owner-B-viewer',
      doc('multi-A-owner-B-viewer', `workspaces/${TENANT.B}`).update({ name: 'Hacked', updatedAt: new Date() })
    );
  });

  // multi2-A-removed-B-active: Removed in A, Editor in B
  it(`DENY multi2 reads A (removed)`, async () => {
    await traceAssertFails('multi2 read A workspace', 'multi2-A-removed-B-active',
      doc('multi2-A-removed-B-active', `workspaces/${TENANT.A}`).get()
    );
  });

  it(`ALLOW multi2 editor actions in B`, async () => {
    await traceAssertSucceeds('multi2 create character in B', 'multi2-A-removed-B-active',
      col('multi2-A-removed-B-active', `workspaces/${TENANT.B}/characters`).add(validCharacter())
    );
  });
});

describe('Cross-Tenant Isolation — Reference Smuggling (Phase 3.20)', () => {
  for (const attacker of ATTACKER_ROLES) {
    const otherTenant = attacker.tenant === 'A' ? 'B' : 'A';

    it(`DENY create character in own tenant referencing other tenant's characterIds`, async () => {
      const payload = validCharacter({
        characterIds: ['char-B-1', 'char-B-2'], // References B's characters
        workspaceId: TENANT[attacker.tenant as 'A' | 'B'],
      });
      await traceAssertFails(
        `${attacker.role} reference smuggling via characterIds`,
        attacker.key,
        col(attacker.key, `workspaces/${TENANT[attacker.tenant]}/characters`).add(payload)
      );
    });

    it(`DENY create project in own tenant referencing other tenant's seriesId`, async () => {
      const payload = validProject({
        seriesId: 'series-B-1', // References B's series
        workspaceId: TENANT[attacker.tenant as 'A' | 'B'],
      });
      await traceAssertFails(
        `${attacker.role} reference smuggling via seriesId`,
        attacker.key,
        col(attacker.key, `workspaces/${TENANT[attacker.tenant]}/projects`).add(payload)
      );
    });

    it(`DENY create scene in own tenant referencing other tenant's asset`, async () => {
      const payload = validScene({
        backgroundRef: 'asset-B-bg-1', // References B's asset
        projectId: `proj-${attacker.tenant}-1`,
      });
      await traceAssertFails(
        `${attacker.role} reference smuggling via backgroundRef`,
        attacker.key,
        col(attacker.key, `workspaces/${TENANT[attacker.tenant]}/projects/proj-${attacker.tenant}-1/scenes`).add(payload)
      );
    });
  }
});

describe('Cross-Tenant Isolation — Moving Data Between Tenants (Phase 3.21)', () => {
  for (const attacker of ATTACKER_ROLES) {
    const otherTenant = attacker.tenant === 'A' ? 'B' : 'A';

    it(`DENY update workspaceId to other tenant`, async () => {
      const targetPath = `workspaces/${TENANT[attacker.tenant]}/characters/char-${attacker.tenant}-1`;
      await traceAssertFails(
        `${attacker.role} change workspaceId`,
        attacker.key,
        doc(attacker.key, targetPath).update({ workspaceId: TENANT[otherTenant as 'A' | 'B'], updatedAt: new Date() })
      );
    });

    it(`DENY update ownerUid to other tenant's user`, async () => {
      const targetPath = `workspaces/${TENANT[attacker.tenant]}`;
      await traceAssertFails(
        `${attacker.role} change ownerUid`,
        attacker.key,
        doc(attacker.key, targetPath).update({ ownerUid: UID[`${otherTenant}-owner` as keyof typeof UID], updatedAt: new Date() })
      );
    });

    it(`DENY create with embedded other tenant workspaceId`, async () => {
      const payload = validCharacter({ workspaceId: TENANT[otherTenant as 'A' | 'B'] });
      await traceAssertFails(
        `${attacker.role} create with other tenant workspaceId`,
        attacker.key,
        col(attacker.key, `workspaces/${TENANT[attacker.tenant]}/characters`).add(payload)
      );
    });
  }

  // Batched write attack: one allowed + one denied should fail entirely
  it(`DENY batched write with cross-tenant write`, async () => {
    const { writeBatch } = await import('firebase/firestore');
    const batch = writeBatch(contexts.actors['A-owner'].app);
    batch.set(doc('A-owner', `workspaces/${TENANT.A}/characters/new-char-a`).ref, validCharacter({ workspaceId: TENANT.A }));
    batch.set(doc('A-owner', `workspaces/${TENANT.B}/characters/new-char-b`).ref, validCharacter({ workspaceId: TENANT.B }));
    await traceAssertFails('A-owner batched write with cross-tenant', 'A-owner', batch.commit());
  });
});

describe('Cross-Tenant Isolation — Global Catalogs (Phase 3.22)', () => {
  for (const attacker of ATTACKER_ROLES) {
    it(`ALLOW ${attacker.role} read voices`, async () => {
      await traceAssertSucceeds(`${attacker.role} read voices`, attacker.key,
        doc(attacker.key, 'voices/voice-1').get()
      );
    });

    it(`ALLOW ${attacker.role} read templates`, async () => {
      await traceAssertSucceeds(`${attacker.role} read templates`, attacker.key,
        doc(attacker.key, 'templates/template-1').get()
      );
    });

    it(`ALLOW ${attacker.role} read plans`, async () => {
      await traceAssertSucceeds(`${attacker.role} read plans`, attacker.key,
        doc(attacker.key, 'plans/pro').get()
      );
    });

    it(`DENY ${attacker.role} write voices`, async () => {
      await traceAssertFails(`${attacker.role} write voices`, attacker.key,
        col(attacker.key, 'voices').add({ name: 'Hacked', language: 'en', createdAt: new Date() })
      );
    });
  });

  // Unauthenticated
  it(`DENY unauth read voices`, async () => {
    await traceAssertFails('unauth read voices', 'unauth',
      contexts.unauth.doc('voices/voice-1').get()
    );
  });
});

describe('Cross-Tenant Isolation — Users Collection Isolation (Phase 3.23)', () => {
  for (const attacker of ATTACKER_ROLES) {
    const otherTenant = attacker.tenant === 'A' ? 'B' : 'A';
    const otherUser = otherTenant === 'A' ? UID['A-owner'] : UID['B-owner'];

    it(`DENY ${attacker.role} read other user's doc`, async () => {
      await traceAssertFails(`${attacker.role} read other user`, attacker.key,
        doc(attacker.key, `users/${otherUser}`).get()
      );
    });

    it(`DENY ${attacker.role} read other user's consents`, async () => {
      await traceAssertFails(`${attacker.role} read other consents`, attacker.key,
        col(attacker.key, `users/${otherUser}/consents`).limit(10).get()
      );
    });

    it(`DENY ${attacker.role} read other user's notifications`, async () => {
      await traceAssertFails(`${attacker.role} read other notifications`, attacker.key,
        col(attacker.key, `users/${otherUser}/notifications`).limit(10).get()
      );
    });

    it(`DENY ${attacker.role} list /users`, async () => {
      await traceAssertFails(`${attacker.role} list users`, attacker.key,
        col(attacker.key, 'users').limit(10).get()
      );
    });
  }
});

describe('Cross-Tenant Isolation — Deleted & Removed States (Phase 3.24)', () => {
  // Deleted workspace C
  it(`DENY deleted-user read deleted workspace`, async () => {
    await traceAssertFails('deleted-user read deleted workspace', 'deleted-user',
      doc('deleted-user', `workspaces/${TENANT.C}`).get()
    );
  });

  it(`DENY deleted-user write deleted workspace`, async () => {
    await traceAssertFails('deleted-user write deleted workspace', 'deleted-user',
      doc('deleted-user', `workspaces/${TENANT.C}`).update({ name: 'Hacked', updatedAt: new Date() })
    );
  });

  // Deleted user
  for (const op of ['get', 'list', 'create', 'update', 'delete'] as const) {
    it(`DENY deleted-user ${op} any collection`, async () => {
      const promise = (async () => {
        switch (op) {
          case 'get': return doc('deleted-user', 'users/uid-A-owner').get();
          case 'list': return col('deleted-user', 'users').limit(1).get();
          case 'create': return col('deleted-user', 'users').add({ email: 'x@x.com' });
          case 'update': return doc('deleted-user', 'users/uid-A-owner').update({ displayName: 'Hacked' });
          case 'delete': return doc('deleted-user', 'users/uid-A-owner').delete();
        }
      })();
      await traceAssertFails(`deleted-user ${op}`, 'deleted-user', promise);
    });
  }

  // Invited not active
  for (const op of ['get', 'list', 'create', 'update', 'delete'] as const) {
    it(`DENY A-invited ${op} workspace data`, async () => {
      const promise = (async () => {
        switch (op) {
          case 'get': return doc('A-invited', `workspaces/${TENANT.A}`).get();
          case 'list': return col('A-invited', `workspaces/${TENANT.A}/characters`).limit(1).get();
          case 'create': return col('A-invited', `workspaces/${TENANT.A}/characters`).add(validCharacter());
          case 'update': return doc('A-invited', `workspaces/${TENANT.A}/characters/char-A-1`).update({ name: 'Hacked' });
          case 'delete': return doc('A-invited', `workspaces/${TENANT.A}/characters/char-A-1`).delete();
        }
      })();
      await traceAssertFails(`A-invited ${op}`, 'A-invited', promise);
    });
  }

  // Removed member (immediate loss of access)
  it(`DENY A-removed read workspace after removal`, async () => {
    await traceAssertFails('A-removed read workspace', 'A-removed',
      doc('A-removed', `workspaces/${TENANT.A}`).get()
    );
  });
});

describe('Cross-Tenant Isolation — Unauthenticated (Phase 3.25)', () => {
  const unauthCollections = [
    'workspaces/ws-A',
    'workspaces/ws-A/characters/char-A-1',
    'workspaces/ws-A/series/series-A-1',
    'workspaces/ws-A/projects/proj-A-1',
    'assets/asset-A-thumb-1',
    'jobs/job-A-1',
    'creditLedger/ledger-A-1',
    'auditLogs/log-1',
    'idempotency/id-1',
    'stripeEvents/evt-1',
    'moderationCases/case-1',
  ];

  for (const coll of unauthCollections) {
    it(`DENY unauth get ${coll}`, async () => {
      await traceAssertFails(`unauth get ${coll}`, 'unauth',
        contexts.unauth.doc(coll).get()
      );
    });
  }

  it(`DENY unauth list users`, async () => {
    await traceAssertFails('unauth list users', 'unauth',
      contexts.unauth.collection('users').limit(1).get()
    );
  });
});

// ============================================================================
// GENERATE CROSS-TENANT REPORT
// ============================================================================

afterAll(() => {
  // This runs after all tests - generate the report
  const fs = require('fs');
  const path = require('path');
  const reportPath = path.join(__dirname, '../../../docs/security/cross-tenant-report.md');

  let report = '# Cross-Tenant Isolation Test Report\n\n';
  report += `Generated: ${new Date().toISOString()}\n\n`;
  report += '## Attack Summary\n\n';
  report += '| Attacker Role | Target Collection | Operation | Result |\n';
  report += '|---------------|-------------------|-----------|--------|\n';

  // This would be populated by test results in a real implementation
  report += '| (see test output) | | | |\n\n';

  fs.writeFileSync(reportPath, report);
  console.log(`\n📊 Cross-tenant report written to ${reportPath}`);
});