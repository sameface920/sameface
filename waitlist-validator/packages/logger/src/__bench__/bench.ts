// ─────────────────────────────────────────────────────────────
// @sameface/logger — Overhead Benchmark
// Measures per-line overhead (latency, throughput, memory) under realistic load.
// ─────────────────────────────────────────────────────────────

import { Logger } from "../logger";
import { runWithContext } from "../context";

process.env.APP_ENV = "production";
process.env.LOG_FORMAT = "json";
process.env.LOG_HASH_SALT = "guZYtxfq2ogdAaVeDZK20whvXbHuX2oON6AHwBblybc=";

// Discard stdout output during benchmark to measure pure computation overhead
const originalWrite = process.stdout.write;
process.stdout.write = (() => true) as any;

const logger = new Logger();
const ITERATIONS = 10000;

console.error(`\n=== Running @sameface/logger Benchmark (${ITERATIONS.toLocaleString()} lines) ===`);

// Warmup
for (let i = 0; i < 500; i++) {
  logger.info("job.step.completed", {
    jobId: "job_bench_warmup",
    step: "render",
    durationMs: 120,
    outcome: "success",
  });
}

// Force GC if available
if (global.gc) {
  global.gc();
}

const memBefore = process.memoryUsage().heapUsed;
const hrStart = process.hrtime.bigint();

runWithContext(
  {
    traceId: "4bf92f3577b34da6a3ce929d0e0e4736",
    spanId: "00f067aa0ba902b7",
    jobId: "job_bench_12345",
    workspaceId: "ws_benchmark_suite",
  },
  () => {
    for (let i = 0; i < ITERATIONS; i++) {
      logger.info("job.step.completed", {
        step: "render",
        provider: "replicate",
        attempt: 1,
        durationMs: 342,
        costUnits: 15,
        outcome: "success",
        userEmail: "developer@sameface.ai", // PII to be scrubbed
        apiKey: "sk_live_51Mz0000000000000",  // Secret to be scrubbed
      });
    }
  }
);

const hrEnd = process.hrtime.bigint();
const memAfter = process.memoryUsage().heapUsed;

// Restore stdout
process.stdout.write = originalWrite;

const totalNs = Number(hrEnd - hrStart);
const totalMs = totalNs / 1_000_000;
const perLineMicroseconds = (totalNs / ITERATIONS) / 1000;
const opsPerSec = Math.round((ITERATIONS / totalMs) * 1000);
const memDeltaMB = (memAfter - memBefore) / (1024 * 1024);

console.log("\n─────────────────────────────────────────────────────────────");
console.log("BENCHMARK RESULTS (Production Mode JSON with PII Scrubbing):");
console.log("─────────────────────────────────────────────────────────────");
console.log(`• Total Logged Lines    : ${ITERATIONS.toLocaleString()}`);
console.log(`• Total Elapsed Time    : ${totalMs.toFixed(2)} ms`);
console.log(`• Mean Overhead / Line  : ${perLineMicroseconds.toFixed(2)} μs (${(perLineMicroseconds / 1000).toFixed(4)} ms)`);
console.log(`• Throughput            : ${opsPerSec.toLocaleString()} ops/sec`);
console.log(`• Memory Delta (Heap)   : ${memDeltaMB.toFixed(2)} MB`);
console.log("─────────────────────────────────────────────────────────────\n");
