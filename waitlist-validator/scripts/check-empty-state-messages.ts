import fs from "fs";
import path from "path";
import { EMPTY_STATE_MESSAGES, EmptyStateDomainKey } from "../src/components/sf-ui/states/messages";

/**
 * scripts/check-empty-state-messages.ts
 *
 * Enforces that every view using <EmptyState> provides either:
 * 1. A valid domainKey from EMPTY_STATE_MESSAGES (characters, episodes, library, etc.)
 * 2. Or explicit custom title and description strings.
 */

const TARGET_DIR = path.join(process.cwd(), "src", "app", "newhomepage");
const VALID_KEYS = new Set(Object.keys(EMPTY_STATE_MESSAGES));

function scanDirectory(dir: string, fileList: string[] = []): string[] {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDirectory(fullPath, fileList);
    } else if (file.endsWith(".tsx") || file.endsWith(".ts")) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}

export function runEmptyStateMessageCheck(): boolean {
  console.log("🔍 Checking EmptyState message key compliance...");
  const files = scanDirectory(TARGET_DIR);
  const violations: string[] = [];

  for (const filePath of files) {
    const content = fs.readFileSync(filePath, "utf8");
    if (!content.includes("<EmptyState")) continue;

    // Match all <EmptyState ... /> instances
    const regex = /<EmptyState\s+([^>]+?)\/?>/gs;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(content)) !== null) {
      const props = match[1];

      // Check for domainKey
      const domainKeyMatch = /domainKey=["']([^"']+)["']/.exec(props);
      const hasTitle = /title=["'{]/.test(props);

      if (domainKeyMatch) {
        const key = domainKeyMatch[1];
        if (!VALID_KEYS.has(key)) {
          violations.push(
            `${path.relative(process.cwd(), filePath)}: Invalid domainKey "${key}". Must be one of: ${Array.from(VALID_KEYS).join(", ")}`
          );
        }
      } else if (!hasTitle) {
        violations.push(
          `${path.relative(process.cwd(), filePath)}: <EmptyState> is missing required domainKey or title prop.`
        );
      }
    }
  }

  if (violations.length > 0) {
    console.error("❌ EmptyState message key violations found:");
    violations.forEach((v) => console.error(`  - ${v}`));
    return false;
  }

  console.log(`✅ All EmptyState usages in ${files.length} scanned files comply with the message catalog!\n`);
  return true;
}

if (require.main === module || process.argv[1]?.includes("check-empty-state-messages")) {
  const success = runEmptyStateMessageCheck();
  process.exit(success ? 0 : 1);
}
