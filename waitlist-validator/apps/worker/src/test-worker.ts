import { executeWorkerJob, InsufficientCreditsError } from "./job-handler";
import { isWorkerSentryEnabled, flushWorkerSentry } from "./sentry";
import { logger } from "@sameface/logger";

async function runWorkerVerification() {
  logger.info("system.startup.success", {
    message: "=== Testing Cloud Run Worker Logging & Sentry Integration ===",
    sentryEnabled: isWorkerSentryEnabled,
  });

  // Test 1: Successful Job Execution
  const res1 = await executeWorkerJob(
    {
      jobId: "job_test_001",
      step: "reserve",
      provider: "internal",
      attempt: 1,
      maxRetries: 3,
      workspaceId: "ws_acme_corp",
    },
    async (job) => {
      return { ok: true, reservedCredits: 10, step: job.step };
    }
  );
  if (!res1.success || res1.status !== "completed") {
    throw new Error("Test 1 failed");
  }

  // Test 2: Expected Policy Rejection (Must NOT log Sentry error)
  const res2 = await executeWorkerJob(
    {
      jobId: "job_test_002",
      step: "reserve",
      attempt: 1,
      workspaceId: "ws_broke_user",
    },
    async () => {
      throw new InsufficientCreditsError("User balance too low for avatar synthesis");
    }
  );
  if (res2.status !== "policy_rejected" || res2.sentryEventId !== undefined) {
    throw new Error("Test 2 failed: Expected policy rejection should not create Sentry error event");
  }

  // Test 3: Retryable failure (attempt 1 of 3)
  const res3 = await executeWorkerJob(
    {
      jobId: "job_test_003",
      step: "render",
      provider: "replicate",
      attempt: 1,
      maxRetries: 3,
      workspaceId: "ws_acme_corp",
    },
    async () => {
      throw new Error("Replicate upstream socket timeout 504");
    }
  );
  if (res3.status !== "retryable_failure") {
    throw new Error("Test 3 failed: should have marked as retryable_failure");
  }

  // Test 4: Final failure (attempt 3 of 3)
  const res4 = await executeWorkerJob(
    {
      jobId: "job_test_004",
      step: "commit",
      provider: "fal-ai",
      attempt: 3,
      maxRetries: 3,
      workspaceId: "ws_acme_corp",
    },
    async () => {
      throw new Error("Fatal: corrupt frame buffer");
    }
  );
  if (res4.status !== "final_failure") {
    throw new Error("Test 4 failed: should have marked as final_failure");
  }

  // Test 5: Distributed Trace Continuation
  const dummyTrace = "4bf92f3577b34da6a3ce929d0e0e4736";
  const dummyTraceparent = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";
  const res5 = await executeWorkerJob(
    {
      jobId: "job_test_005",
      step: "release",
      attempt: 1,
      workspaceId: "ws_acme_corp",
      traceContext: {
        traceparent: dummyTraceparent,
        traceId: dummyTrace,
      },
    },
    async () => {
      return { released: true };
    }
  );
  if (!res5.success || res5.traceId !== dummyTrace) {
    throw new Error("Test 5 failed: trace ID not continued");
  }

  await flushWorkerSentry(1000);
  logger.info("system.health.checked", {
    status: "all_tests_passed",
  });
}

runWorkerVerification().catch((err) => {
  logger.fatal("system.shutdown.completed", { err });
  process.exit(1);
});
