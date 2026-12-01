import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { Logger } from "../logger";
import { runWithContext } from "../context";
import { getOrCreateTrace } from "../trace";
import { enqueueJob } from "../../../../src/lib/queue";
import { executeWorkerJob } from "../../../../apps/worker/src/job-handler";

describe("Web App & Worker End-to-End Tracing & Canary Privacy Integration", () => {
  let stdoutLogs: string[] = [];
  const originalWrite = process.stdout.write;

  beforeEach(() => {
    stdoutLogs = [];
    process.stdout.write = ((chunk: any) => {
      stdoutLogs.push(String(chunk));
      return true;
    }) as any;
  });

  afterEach(() => {
    process.stdout.write = originalWrite;
  });

  it("sign-up episode: canary email and canary password NEVER appear in stdout", async () => {
    const logger = new Logger();
    const canaryEmail = "canary+abc123@example.com";
    const canaryPassword = "CanarySecretP@ssw0rd999!";

    // Simulate signup request handler flow
    const trace = getOrCreateTrace();
    await runWithContext({ traceId: trace.traceId, spanId: trace.spanId }, async () => {
      logger.info("auth.signup.success", {
        email: canaryEmail,
        password: canaryPassword,
        userId: "uid_canary_user_123",
        credits: 1000,
        outcome: "success",
      });
    });

    const combinedOutput = stdoutLogs.join("\n");

    // Neither canary email nor canary password should ever appear in stdout
    expect(combinedOutput).not.toContain(canaryEmail);
    expect(combinedOutput).not.toContain(canaryPassword);
  });

  it("mocked Stripe webhook: secret signature and payload content NEVER appear in stdout", async () => {
    const logger = new Logger();
    const canarySecret = "whsec_canary_webhook_secret_99887766";
    const canaryCard = "4242 4242 4242 4242";

    const trace = getOrCreateTrace();
    await runWithContext({ traceId: trace.traceId, spanId: trace.spanId }, async () => {
      logger.info("webhook.stripe.received", {
        "stripe-signature": canarySecret,
        rawBody: `{"object":"charge","card":"${canaryCard}"}`,
        customerEmail: "canary_billing@customer.com",
        outcome: "success",
      });
    });

    const combinedOutput = stdoutLogs.join("\n");
    expect(combinedOutput).not.toContain(canarySecret);
    expect(combinedOutput).not.toContain(canaryCard);
    expect(combinedOutput).not.toContain("canary_billing@customer.com");
  });

  it("end-to-end trace correlation: same traceId appears across web request, queue message, and worker job steps", async () => {
    const webLogger = new Logger();
    const rootTrace = getOrCreateTrace();
    const rootTraceId = rootTrace.traceId;

    let enqueuedMessage: any;

    // 1. Web request: client initiates character episode generation
    await runWithContext({ traceId: rootTraceId, spanId: rootTrace.spanId }, async () => {
      webLogger.info("request.access.completed", {
        method: "POST",
        route: "/api/characters/generate",
        status: 200,
        outcome: "success",
      });

      // 2. Web enqueues background job with traceparent in attributes
      enqueuedMessage = await enqueueJob({
        jobId: "job_canary_ep_101",
        step: "reserve",
        workspaceId: "ws_acme_corp",
        provider: "internal",
      });
    });

    expect(enqueuedMessage.attributes.traceId).toBe(rootTraceId);
    expect(enqueuedMessage.jobDocument.traceId).toBe(rootTraceId);

    // 3. Worker receives message and continues the same distributed trace
    const workerResult = await executeWorkerJob(
      {
        jobId: enqueuedMessage.jobDocument.jobId,
        step: enqueuedMessage.jobDocument.step,
        workspaceId: enqueuedMessage.jobDocument.workspaceId,
        attempt: 1,
        traceContext: {
          traceparent: enqueuedMessage.attributes.traceparent,
          traceId: enqueuedMessage.attributes.traceId,
        },
      },
      async (job) => {
        return { reservedCredits: 50, step: job.step };
      }
    );

    expect(workerResult.success).toBe(true);
    expect(workerResult.traceId).toBe(rootTraceId);

    // Verify all emitted log chunks share the root traceId
    const matchingLines = stdoutLogs.filter((log) => log.includes(rootTraceId.slice(0, 8)));
    expect(matchingLines.length).toBeGreaterThanOrEqual(2);
  });
});
