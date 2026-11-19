#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────
// scripts/csp-violations-summary.ts
// Analyzes JSON-lines log exports from Cloud Logging / local logger
// and prints a formatted summary table of CSP violations grouped by
// directive and blocked origin.
//
// Usage:
//   node -r ts-node/register scripts/csp-violations-summary.ts [logfile.jsonl]
//   cat cloud-logging.jsonl | npx tsx scripts/csp-violations-summary.ts
// ─────────────────────────────────────────────────────────────

import fs from "fs";
import readline from "readline";

interface ViolationGroup {
  directive: string;
  blockedOrigin: string;
  count: number;
  samplePaths: Set<string>;
  dispositions: Set<string>;
  sampleSnippet?: string;
}

async function processLogStream(stream: NodeJS.ReadableStream): Promise<void> {
  const rl = readline.createInterface({
    input: stream,
    crlfDelay: Infinity,
  });

  const groups = new Map<string, ViolationGroup>();
  let totalViolations = 0;
  let parsedLines = 0;

  for await (const line of rl) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    parsedLines++;

    try {
      const entry = JSON.parse(trimmed);

      // Support direct logger shape and Cloud Logging jsonPayload
      const payload = entry.ctx || entry.jsonPayload?.ctx || entry;
      const message = entry.message || entry.jsonPayload?.message;

      // Filter for CSP violation events
      if (message !== "csp.violation" && !payload.directive) {
        continue;
      }

      const directive = String(payload.directive || "unknown");
      const blockedOrigin = String(payload.blockedOrigin || "unknown");
      const documentPath = String(payload.documentPath || "/");
      const disposition = String(payload.disposition || "report");
      const count = Number(payload.count || 1);
      const sample = payload.sample ? String(payload.sample) : undefined;

      const groupKey = `${directive}|${blockedOrigin}`;
      const existing = groups.get(groupKey);

      if (!existing) {
        groups.set(groupKey, {
          directive,
          blockedOrigin,
          count,
          samplePaths: new Set([documentPath]),
          dispositions: new Set([disposition]),
          sampleSnippet: sample,
        });
      } else {
        existing.count += count;
        existing.samplePaths.add(documentPath);
        existing.dispositions.add(disposition);
        if (!existing.sampleSnippet && sample) {
          existing.sampleSnippet = sample;
        }
      }

      totalViolations += count;
    } catch {
      // Ignore non-JSON lines
    }
  }

  // Sort groups by count descending
  const sorted = Array.from(groups.values()).sort((a, b) => b.count - a.count);

  console.log("\n================================================================================");
  console.log("               CONTENT SECURITY POLICY (CSP) VIOLATION SUMMARY                   ");
  console.log("================================================================================");
  console.log(`Parsed Log Lines   : ${parsedLines.toLocaleString()}`);
  console.log(`Total Violations   : ${totalViolations.toLocaleString()}`);
  console.log(`Unique Groups      : ${sorted.length}`);
  console.log("--------------------------------------------------------------------------------\n");

  if (sorted.length === 0) {
    console.log("No CSP violations detected in the provided log stream. Policy is clean!\n");
    return;
  }

  // Format table output
  console.log(
    "COUNT".padEnd(8) +
      "DIRECTIVE".padEnd(20) +
      "BLOCKED ORIGIN".padEnd(35) +
      "PATHS".padEnd(25) +
      "DISPOSITION"
  );
  console.log("-".repeat(105));

  for (const item of sorted) {
    const countStr = String(item.count).padEnd(8);
    const dirStr = item.directive.slice(0, 18).padEnd(20);
    const originStr = item.blockedOrigin.slice(0, 33).padEnd(35);
    const pathsArray = Array.from(item.samplePaths);
    const pathsStr = (
      pathsArray.length > 1
        ? `${pathsArray[0]} (+${pathsArray.length - 1} more)`
        : pathsArray[0] || "/"
    )
      .slice(0, 23)
      .padEnd(25);
    const dispStr = Array.from(item.dispositions).join(", ");

    console.log(`${countStr}${dirStr}${originStr}${pathsStr}${dispStr}`);
    if (item.sampleSnippet) {
      console.log(`         Sample: "${item.sampleSnippet.slice(0, 60)}"`);
    }
  }

  console.log("\n================================================================================\n");
}

async function main(): Promise<void> {
  const filePath = process.argv[2];

  if (filePath) {
    if (!fs.existsSync(filePath)) {
      console.error(`Error: File not found "${filePath}"`);
      process.exit(1);
    }
    const fileStream = fs.createReadStream(filePath, { encoding: "utf8" });
    await processLogStream(fileStream);
  } else {
    // Read from standard input
    if (process.stdin.isTTY) {
      console.log("Reading CSP violation logs from STDIN (pipe log lines or pass file path)...");
    }
    await processLogStream(process.stdin);
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error("Fatal error generating CSP violation summary:", err);
    process.exit(1);
  });
}

export { processLogStream };
