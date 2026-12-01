import { execSync } from "child_process";
import fs from "fs";
import path from "path";

/**
 * scripts/check-waitlist-frozen.ts
 *
 * Enforces the strict freeze on the live waitlist page.
 * CI and pre-commit checks will FAIL if any file in the frozen list is modified,
 * if root layout or global stylesheets are touched, or if existing next.config headers are modified.
 */

const FROZEN_FILES = new Set([
  // Waitlist Routes & Page Files
  "src/app/page.tsx",
  "src/app/waitlist/page.tsx",
  "src/app/mascot/page.tsx",
  "src/app/mascot/MascotClient.tsx",

  // Waitlist Components & Configuration
  "src/config/site.ts",
  "src/components/PageViewLogger.tsx",
  "src/components/Navbar.tsx",
  "src/components/VidAiPromptBox.tsx",
  "src/components/VidAiHeroVideoMockup.tsx",
  "src/components/TestimonialMarquee.tsx",
  "src/components/MultilingualSection.tsx",
  "src/components/SocialAutomationSection.tsx",
  "src/components/EnterpriseFooter.tsx",
  "src/components/LiveLeadToast.tsx",
  "src/components/LaunchCountdown.tsx",
  "src/components/FounderPassSection.tsx",
  "src/components/ShareButtons.tsx",
  "src/app/api/waitlist/route.ts",
  "src/lib/firestore.ts",

  // Shared Global Files (Frozen by default)
  "src/app/layout.tsx",
  "src/app/globals.css",
  "src/context/AuthContext.tsx",
  "src/components/FirebaseAnalytics.tsx",
  "src/components/legal/LegalConsentModal.tsx",
  "src/lib/security/csp.ts",
]);

/**
 * Whitelisted changes:
 * Empty by default. Any temporary or emergency exception must be documented with rationale.
 */
interface WhitelistEntry {
  file: string;
  reason: string;
}

const WHITELISTED_EXCEPTIONS: WhitelistEntry[] = [
  // Example format:
  // { file: "src/config/site.ts", reason: "Approved legal entity name update" }
];

function getChangedFiles(): string[] {
  try {
    // Check against origin/main or previous commit if in git
    const diffCommands = [
      "git diff --name-only origin/main...HEAD",
      "git diff --name-only HEAD",
      "git diff --name-only --cached",
      "git diff --name-only",
      "git status --porcelain",
    ];

    const changed = new Set<string>();

    for (const cmd of diffCommands) {
      try {
        const out = execSync(cmd, { encoding: "utf8", stdio: ["pipe", "pipe", "ignore"] });
        for (const line of out.split("\n")) {
          const trimmed = line.trim();
          if (!trimmed) continue;
          // If status --porcelain, split prefix (e.g. " M file.ts" or "M  file.ts")
          const filePath = trimmed.replace(/^[MADRCU?! ]+\s+/, "").replace(/\\/g, "/");
          if (filePath) changed.add(filePath);
        }
      } catch {
        // Fallback to next diff command if branch ref not found
      }
    }

    return Array.from(changed);
  } catch (err) {
    console.warn("Could not execute git diff. Inspecting local working tree.");
    return [];
  }
}

function checkNextConfigHeaders(): boolean {
  try {
    const diff = execSync("git diff HEAD next.config.ts", { encoding: "utf8" });
    if (!diff) return true;
    // Check if headers() function or baseline headers array was modified
    if (diff.includes("headers()") || diff.includes("globalHeaders") || diff.includes("baselineHeadersDict")) {
      console.error("❌ VIOLATION: next.config.ts headers configuration was altered!");
      return false;
    }
  } catch {
    // No git diff on next.config.ts
  }
  return true;
}

export function runFrozenCheck(): void {
  console.log("🔒 Running Waitlist Frozen Verification...");
  const changedFiles = getChangedFiles();
  const violations: string[] = [];

  for (const changed of changedFiles) {
    const normalized = changed.replace(/\\/g, "/");
    if (FROZEN_FILES.has(normalized)) {
      const isWhitelisted = WHITELISTED_EXCEPTIONS.some(
        (w) => w.file === normalized
      );
      if (!isWhitelisted) {
        violations.push(normalized);
      } else {
        const entry = WHITELISTED_EXCEPTIONS.find((w) => w.file === normalized);
        console.warn(`⚠️ Warning: Whitelisted change in frozen file: ${normalized} (${entry?.reason})`);
      }
    }
  }

  const headersOk = checkNextConfigHeaders();

  if (violations.length > 0 || !headersOk) {
    console.error("\n❌ WAITLIST FREEZE VIOLATION DETECTED!");
    console.error("The following frozen files were modified:");
    for (const v of violations) {
      console.error(`  - ${v}`);
    }
    console.error("\nThe live waitlist page is frozen and must NOT be altered in any way.");
    console.error("Refer to docs/design/frozen-waitlist.md for architecture and scoping guidelines.\n");
    process.exit(1);
  }

  console.log("✅ Waitlist freeze verified: ZERO frozen files touched.\n");
}

if (process.argv[1]?.includes("check-waitlist-frozen")) {
  runFrozenCheck();
}
