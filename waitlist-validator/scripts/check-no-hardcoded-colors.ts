import fs from "fs";
import path from "path";

/**
 * scripts/check-no-hardcoded-colors.ts
 *
 * Scans /newhomepage files and the new route group to enforce that
 * NO hardcoded color values (hex, rgb, hsl) are used directly in components.
 * All styling must utilize semantic tokens (e.g. bg-sf-*, text-sf-*, border-sf-*).
 *
 * Fails CI if violations are detected.
 */

const TARGET_DIRS = [
  path.join(process.cwd(), "src", "app", "newhomepage"),
  path.join(process.cwd(), "src", "components", "sf-ui"),
];

// Allowed files or locations where raw values are technically necessary:
// 1. layout.tsx viewport metadata requires static hex strings for browser theme-color meta tags
// 2. design-tokens/page.tsx is the developer showcase demonstrating token values
const ALLOWED_EXCEPTIONS = new Set([
  path.join(process.cwd(), "src", "app", "newhomepage", "layout.tsx").replace(/\\/g, "/"),
  path.join(process.cwd(), "src", "app", "newhomepage", "design-tokens", "page.tsx").replace(/\\/g, "/"),
]);

function scanDirectory(dir: string): string[] {
  let files: string[] = [];
  if (!fs.existsSync(dir)) return files;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(scanDirectory(fullPath));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith(".tsx") || entry.name.endsWith(".ts") || entry.name.endsWith(".css"))
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

export function checkNoHardcodedColors(): boolean {
  console.log("🎨 Scanning /newhomepage and sf-ui for raw/hardcoded color values...");

  const files = TARGET_DIRS.flatMap((d) => scanDirectory(d));
  const violations: { file: string; line: number; match: string; text: string }[] = [];

  // Patterns for hardcoded colors in markup / classes / style attributes:
  // e.g. bg-[#...], text-[#...], border-[#...], #6C4DFF, rgb(...), rgba(...), hsl(...)
  const hexPattern = /#(?:[0-9a-fA-F]{3,8})\b/g;
  const rgbPattern = /\b(?:rgb|rgba|hsl|hsla)\([^)]+\)/g;

  for (const file of files) {
    const normalizedPath = file.replace(/\\/g, "/");
    if (ALLOWED_EXCEPTIONS.has(normalizedPath)) {
      continue;
    }

    const content = fs.readFileSync(file, "utf8");
    const lines = content.split("\n");

    for (let i = 0; i < lines.length; i++) {
      const lineText = lines[i];

      // Ignore comments
      if (lineText.trim().startsWith("//") || lineText.trim().startsWith("/*") || lineText.trim().startsWith("*")) {
        continue;
      }

      // Check for rgb / hsl
      const rgbMatches = lineText.match(rgbPattern);
      if (rgbMatches) {
        for (const m of rgbMatches) {
          violations.push({
            file: path.relative(process.cwd(), file),
            line: i + 1,
            match: m,
            text: lineText.trim(),
          });
        }
      }

      // Check for hex colors (filter out anchor links like href="#studio", id="#...")
      const hexMatches = lineText.match(hexPattern);
      if (hexMatches) {
        for (const m of hexMatches) {
          // Check if it's an anchor href or ID
          const isAnchorLink =
            lineText.includes(`href="${m}"`) ||
            lineText.includes(`href='${m}'`) ||
            lineText.includes(`href={\`${m}\`}`) ||
            lineText.includes(`"${m}"`) && (lineText.includes("href") || lineText.includes("anchor"));

          if (!isAnchorLink) {
            violations.push({
              file: path.relative(process.cwd(), file),
              line: i + 1,
              match: m,
              text: lineText.trim(),
            });
          }
        }
      }
    }
  }

  if (violations.length > 0) {
    console.error("\n❌ HARDCODED COLOR VIOLATION DETECTED in /newhomepage:");
    for (const v of violations) {
      console.error(`  - ${v.file}:${v.line} -> Found raw color '${v.match}' in: "${v.text}"`);
    }
    console.error("\nPlease replace raw colors with semantic tokens (e.g. bg-sf-*, text-sf-*, border-sf-*).\n");
    return false;
  }

  console.log("✅ Zero hardcoded colors found in /newhomepage! All components use semantic design tokens.\n");
  return true;
}

if (process.argv[1]?.includes("check-no-hardcoded-colors")) {
  const success = checkNoHardcodedColors();
  if (!success) {
    process.exit(1);
  }
}
