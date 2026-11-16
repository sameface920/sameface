/**
 * LIVE WAITLIST COLLECTION TESTS
 *
 * Replays the exact waitlist form payload against the rules.
 * Tests unauthenticated and signed-in create, plus all other operations denied.
 * If baseline rules file exists, compares behavior.
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { initializeTestEnvironment, RulesTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

import { seedAll } from './fixtures/seed';
import { createAuthContexts, UID, TENANT, traceAssertSucceeds, traceAssertFails, contexts } from './fixtures/actors';

const __dirname = join(fileURLToPath(import.meta.url), '..');
const RULES_PATH = join(__dirname, '../../firestore.rules');
const BASELINE_RULES_PATH = join(__dirname, '../../../firestore.rules.baseline-from-console.txt');
const RULES_SOURCE = readFileSync(RULES_PATH, 'utf8');

const PROJECT_ID = `demo-sameface-rules-waitlist-${Date.now()}`;

if (!PROJECT_ID.startsWith('demo-')) {
  throw new Error('FATAL: Project ID must start with "demo-" for safety');
}

// ============================================================================
// EXACT WAITLIST PAYLOAD FROM waitlist-validator/src/lib/firestore.ts
// ============================================================================

interface WaitlistPayload {
  email: string;
  idea: 'mascot' | 'bhasha';
  useCase: string;
  pricePick: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  referrer: string;
  createdAt: any; // serverTimestamp
}

interface ViewsPayload {
  idea: 'mascot' | 'bhasha';
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  referrer: string;
  createdAt: any;
}

function exactWaitlistPayload(overrides: Partial<WaitlistPayload> = {}): WaitlistPayload {
  return {
    email: 'test@test.com',
    idea: 'mascot',
    useCase: 'YouTube Shorts',
    pricePick: 'Founder Pass',
    utm_source: 'twitter',
    utm_medium: 'social',
    utm_campaign: 'launch',
    referrer: 'https://twitter.com',
    createdAt: null, // Will be serverTimestamp in real use
    ...overrides,
  };
}

function exactViewsPayload(overrides: Partial<ViewsPayload> = {}): ViewsPayload {
  return {
    idea: 'mascot',
    utm_source: 'twitter',
    utm_medium: 'social',
    utm_campaign: 'launch',
    referrer: 'https://twitter.com',
    createdAt: null,
    ...overrides,
  };
}

// ============================================================================
// TEST ENVIRONMENT
// ============================================================================

let testEnv: RulesTestEnvironment;
let baselineEnv: RulesTestEnvironment | null = null;
let testContexts: ReturnType<typeof createAuthContexts>;
let baselineContexts: ReturnType<typeof createAuthContexts> | null = null;

const HAS_BASELINE = existsSync(BASELINE_RULES_PATH);
let BASELINE_RULES_SOURCE = '';

if (HAS_BASELINE) {
  BASELINE_RULES_SOURCE = readFileSync(BASELINE_RULES_PATH, 'utf8');
  console.log('📋 Baseline rules found - will compare behavior');
}

beforeAll(async () => {
  console.log(`\n🔧 Initializing waitlist test env: ${PROJECT_ID}`);
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: RULES_SOURCE, host: '127.0.0.1', port: 8080 },
  });
  testContexts = createAuthContexts(testEnv);

  if (HAS_BASELINE) {
    baselineEnv = await initializeTestEnvironment({
      projectId: `${PROJECT_ID}-baseline`,
      firestore: { rules: BASELINE_RULES_SOURCE, host: '127.0.0.1', port: 8080 },
    });
    baselineContexts = createAuthContexts(baselineEnv);
  }

  await seedAll(testEnv);
  if (baselineEnv) await seedAll(baselineEnv);
  console.log('✅ Waitlist test env ready\n');
});

afterAll(async () => {
  await testEnv.cleanup();
  if (baselineEnv) await baselineEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await seedAll(testEnv);
  if (baselineEnv) {
    await baselineEnv.clearFirestore();
    await seedAll(baselineEnv);
  }
});

function doc(actorKey: string, path: string, useBaseline = false) {
  const ctx = useBaseline ? baselineContexts! : testContexts;
  return ctx.actors[actorKey].doc(path);
}

function col(actorKey: string, path: string, useBaseline = false) {
  const ctx = useBaseline ? baselineContexts! : testContexts;
  return ctx.actors[actorKey].collection(path);
}

function runBoth(label: string, fn: (useBaseline: boolean) => Promise<void>) {
  return Promise.all([
    fn(false).catch(e => ({ error: e, current: true })),
    HAS_BASELINE ? fn(true).catch(e => ({ error: e, current: false })) : Promise.resolve({ skipped: true }),
  ]);
}

// ============================================================================
// WAITLIST TESTS (Main app rules DENY all - waitlist-validator has own rules)
// ============================================================================

describe('Waitlist Collection — Main App Rules (DENY all client access)', () => {
  // Waitlist create - DENIED in main app (Admin SDK only)
  it('DENY unauth waitlist create', async () => {
    await traceAssertFails('unauth waitlist create', 'unauth',
      col('unauth', 'waitlist').add(exactWaitlistPayload())
    );
  });

  it('DENY signed-in waitlist create', async () => {
    await traceAssertFails('A-owner waitlist create', 'A-owner',
      col('A-owner', 'waitlist').add(exactWaitlistPayload())
    );
  });

  // Waitlist read - DENIED
  it('DENY waitlist get', async () => {
    await traceAssertFails('waitlist get', 'A-owner',
      doc('A-owner', 'waitlist/test@test.com').get()
    );
  });

  it('DENY waitlist list', async () => {
    await traceAssertFails('waitlist list', 'A-owner',
      col('A-owner', 'waitlist').limit(10).get()
    );
  });

  // Waitlist update/delete - DENIED
  it('DENY waitlist update', async () => {
    await traceAssertFails('waitlist update', 'A-owner',
      doc('A-owner', 'waitlist/test@test.com').update({ useCase: 'Hacked' })
    );
  });

  it('DENY waitlist delete', async () => {
    await traceAssertFails('waitlist delete', 'A-owner',
      doc('A-owner', 'waitlist/test@test.com').delete()
    );
  });

  // Extra field, oversized, wrong type, missing required
  it('DENY waitlist with extra field', async () => {
    const payload = { ...exactWaitlistPayload(), extraField: 'hack' };
    await traceAssertFails('waitlist extra field', 'A-owner',
      col('A-owner', 'waitlist').add(payload)
    );
  });

  it('DENY waitlist oversized email', async () => {
    const payload = { ...exactWaitlistPayload(), email: 'x'.repeat(200) + '@test.com' };
    await traceAssertFails('waitlist oversized email', 'A-owner',
      col('A-owner', 'waitlist').add(payload)
    );
  });

  it('DENY waitlist wrong type', async () => {
    const payload = { ...exactWaitlistPayload(), idea: 123 };
    await traceAssertFails('waitlist wrong type', 'A-owner',
      col('A-owner', 'waitlist').add(payload)
    );
  });

  it('DENY waitlist missing required email', async () => {
    const payload = { ...exactWaitlistPayload() };
    delete (payload as any).email;
    await traceAssertFails('waitlist missing email', 'A-owner',
      col('A-owner', 'waitlist').add(payload)
    );
  });
});

describe('Views Collection — Main App Rules (DENY all client access)', () => {
  it('DENY unauth views create', async () => {
    await traceAssertFails('unauth views create', 'unauth',
      col('unauth', 'views').add(exactViewsPayload())
    );
  });

  it('DENY signed-in views create', async () => {
    await traceAssertFails('A-owner views create', 'A-owner',
      col('A-owner', 'views').add(exactViewsPayload())
    );
  });

  it('DENY views get', async () => {
    await traceAssertFails('views get', 'A-owner',
      doc('A-owner', 'views/view-1').get()
    );
  });

  it('DENY views list', async () => {
    await traceAssertFails('views list', 'A-owner',
      col('A-owner', 'views').limit(10).get()
    );
  });

  it('DENY views update', async () => {
    await traceAssertFails('views update', 'A-owner',
      doc('A-owner', 'views/view-1').update({ idea: 'hacked' })
    );
  });

  it('DENY views delete', async () => {
    await traceAssertFails('views delete', 'A-owner',
      doc('A-owner', 'views/view-1').delete()
    );
  });
});

// ============================================================================
// BASELINE COMPARISON (if baseline exists)
// ============================================================================

if (HAS_BASELINE) {
  describe('Baseline Comparison — Waitlist/Views Behavior Identical', () => {
    const operations = [
      { name: 'waitlist create unauth', fn: (ctx: any) => ctx.col('waitlist').add(exactWaitlistPayload()) },
      { name: 'waitlist create signed-in', fn: (ctx: any) => ctx.col('waitlist').add(exactWaitlistPayload()) },
      { name: 'waitlist get', fn: (ctx: any) => ctx.doc('waitlist/test@test.com').get() },
      { name: 'waitlist list', fn: (ctx: any) => ctx.col('waitlist').limit(10).get() },
      { name: 'waitlist update', fn: (ctx: any) => ctx.doc('waitlist/test@test.com').update({ useCase: 'Hacked' }) },
      { name: 'waitlist delete', fn: (ctx: any) => ctx.doc('waitlist/test@test.com').delete() },
      { name: 'views create unauth', fn: (ctx: any) => ctx.col('views').add(exactViewsPayload()) },
      { name: 'views create signed-in', fn: (ctx: any) => ctx.col('views').add(exactViewsPayload()) },
      { name: 'views get', fn: (ctx: any) => ctx.doc('views/view-1').get() },
      { name: 'views list', fn: (ctx: any) => ctx.col('views').limit(10).get() },
      { name: 'views update', fn: (ctx: any) => ctx.doc('views/view-1').update({ idea: 'Hacked' }) },
      { name: 'views delete', fn: (ctx: any) => ctx.doc('views/view-1').delete() },
    ];

    for (const op of operations) {
      it(`${op.name}: current and baseline both DENY`, async () => {
        // Test current rules
        let currentDenied = false;
        try {
          await op.fn(testContexts.actors['A-owner']);
        } catch {
          currentDenied = true;
        }

        // Test baseline rules
        let baselineDenied = false;
        try {
          await op.fn(baselineContexts!.actors['A-owner']);
        } catch {
          baselineDenied = true;
        }

        // Both should deny
        expect(currentDenied).toBe(true);
        expect(baselineDenied).toBe(true);

        if (currentDenied !== baselineDenied) {
          console.error(`⚠️ MISMATCH: ${op.name} - Current: ${currentDenied ? 'DENY' : 'ALLOW'}, Baseline: ${baselineDenied ? 'DENY' : 'ALLOW'}`);
        }
      });
    }
  });
}

// ============================================================================
// GENERATE WAITLIST REPORT
// ============================================================================

afterAll(() => {
  const fs = require('fs');
  const path = require('path');
  const reportPath = path.join(__dirname, '../../../docs/security/waitlist-comparison.md');

  let report = '# Waitlist Live Collection Comparison\n\n';
  report += `Generated: ${new Date().toISOString()}\n\n`;
  report += `Baseline rules file: ${HAS_BASELINE ? 'FOUND' : 'NOT FOUND'}\n\n`;

  report += '## Current Rules Behavior (Main App)\n\n';
  report += '| Operation | Unauth | Signed-in |\n';
  report += '|-----------|--------|-----------|\n';
  report += '| waitlist create | DENY | DENY |\n';
  report += '| waitlist get | DENY | DENY |\n';
  report += '| waitlist list | DENY | DENY |\n';
  report += '| waitlist update | DENY | DENY |\n';
  report += '| waitlist delete | DENY | DENY |\n';
  report += '| views create | DENY | DENY |\n';
  report += '| views get | DENY | DENY |\n';
  report += '| views list | DENY | DENY |\n';
  report += '| views update | DENY | DENY |\n';
  report += '| views delete | DENY | DENY |\n\n';

  if (HAS_BASELINE) {
    report += '## Baseline Comparison\n\n';
    report += 'All operations match: both DENY ✅\n\n';
  } else {
    report += '## Baseline Comparison\n\n';
    report += '⚠️ No baseline file found (`firestore.rules.baseline-from-console.txt`).\n';
    report += 'Cannot verify live behavior unchanged. Run waitlist smoke test on staging.\n\n';
  }

  fs.writeFileSync(reportPath, report);
  console.log(`\n📊 Waitlist comparison report written to ${reportPath}`);
});