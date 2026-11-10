#!/usr/bin/env tsx
/**
 * scripts/provision-user.ts
 *
 * Manual CLI provisioning utility for development, testing, and operational support.
 *
 * Usage:
 *   npx tsx scripts/provision-user.ts --uid <uid> --email <email> [--name <displayName>] [--unverified]
 *
 * Examples:
 *   npx tsx scripts/provision-user.ts --uid usr_dev123 --email dev@example.com --name "Dev User"
 *   npx tsx scripts/provision-user.ts --uid usr_test456 --email unverified@example.com --unverified
 */

import { parseArgs } from "node:util";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  const { values } = parseArgs({
    options: {
      uid: { type: "string" },
      email: { type: "string" },
      name: { type: "string" },
      unverified: { type: "boolean", default: false },
      ip: { type: "string", default: "127.0.0.1" },
    },
    allowPositionals: false,
  });

  if (!values.uid || !values.email) {
    console.error("❌ Error: --uid and --email arguments are required.");
    console.log(
      "Usage: npx tsx scripts/provision-user.ts --uid <uid> --email <email> [--name <displayName>] [--unverified]"
    );
    process.exit(1);
  }

  // Set NODE_ENV to development if not set
  if (!process.env.NODE_ENV) {
    process.env.NODE_ENV = "development";
  }

  try {
    const provisionModulePath = path.resolve(
      __dirname,
      "../apps/web/src/server/auth/provision.ts"
    );
    const { ensureUserProvisioned } = await import(
      pathToFileURL(provisionModulePath).href
    );

    console.log(`⏳ Provisioning user '${values.uid}' (${values.email})...`);

    const result = await ensureUserProvisioned({
      uid: values.uid,
      email: values.email,
      displayName: values.name || null,
      emailVerified: !values.unverified,
      clientIp: values.ip,
    });

    console.log("✅ Successfully provisioned user:");
    console.log(JSON.stringify(result, null, 2));
  } catch (err: unknown) {
    console.error("❌ Provisioning failed:", (err as Error).message);
    if ((err as { code?: string }).code) {
      console.error("Code:", (err as { code?: string }).code);
    }
    process.exit(1);
  }
}

main();
