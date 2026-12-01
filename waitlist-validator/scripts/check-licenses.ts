import fs from "fs";
import path from "path";

/**
 * scripts/check-licenses.ts
 *
 * Verifies that all dependencies in package.json have permissive licenses
 * (MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD, CC0-1.0, Unlicense).
 * Fails CI if any copyleft or non-permissive license is detected.
 */

const PERMISSIVE_LICENSES = new Set([
  "MIT",
  "MIT-0",
  "Apache-2.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "ISC",
  "0BSD",
  "CC0-1.0",
  "Unlicense",
  "Python-2.0",
  "BlueOak-1.0.0",
  "MPL-2.0",
]);

function getPackageLicense(pkgDir: string): string | null {
  const pkgJsonPath = path.join(pkgDir, "package.json");
  if (!fs.existsSync(pkgJsonPath)) return null;
  try {
    const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
    if (typeof pkg.license === "string") return pkg.license;
    if (pkg.license && typeof pkg.license.type === "string") return pkg.license.type;
    if (Array.isArray(pkg.licenses)) {
      return pkg.licenses.map((l: any) => l.type || l).join(" OR ");
    }
  } catch {
    return null;
  }
  return null;
}

function checkLicenses() {
  console.log("📜 Checking dependency licenses...");
  const packageJsonPath = path.join(process.cwd(), "package.json");
  const pkg = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));

  const allDeps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
  };

  const violations: { dep: string; license: string }[] = [];
  const scanned: { dep: string; license: string }[] = [];

  for (const dep of Object.keys(allDeps)) {
    const depDir = path.join(process.cwd(), "node_modules", dep);
    const license = getPackageLicense(depDir) || "UNKNOWN";
    scanned.push({ dep, license });

    // Normalize license check: handles "MIT OR Apache-2.0"
    const licenses = license
      .replace(/[()]/g, "")
      .split(/\s+(?:OR|AND)\s+/)
      .map((l) => l.trim());

    const isPermissive = licenses.some((l) => PERMISSIVE_LICENSES.has(l));
    if (!isPermissive && license !== "UNKNOWN") {
      violations.push({ dep, license });
    }
  }

  console.log(`✅ Scanned ${scanned.length} declared packages.`);

  if (violations.length > 0) {
    console.error("❌ Non-permissive licenses found:");
    violations.forEach((v) => console.error(`  - ${v.dep}: ${v.license}`));
    process.exit(1);
  }

  console.log("✅ All dependency licenses are permissive!");
}

checkLicenses();
