import http from "http";
import { initWorkerSentry, flushWorkerSentry, isWorkerSentryEnabled, Sentry } from "./sentry";
import { executeWorkerJob, WorkerJob, PolicyRejectionError, InsufficientCreditsError } from "./job-handler";
import { logger, getOrCreateTrace, runWithContext } from "@sameface/logger";

// 1. Initialize Sentry before anything else
initWorkerSentry();

const PORT = parseInt(process.env.PORT || "8080", 10);

/**
 * Handle incoming Cloud Run HTTP requests (e.g. Pub/Sub push subscriptions, Cloud Tasks, or health checks)
 */
const server = http.createServer(async (req, res) => {
  // Health check endpoint
  if (req.method === "GET" && (req.url === "/healthz" || req.url === "/health")) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "healthy", sentryEnabled: isWorkerSentryEnabled }));
    return;
  }

  // Pub/Sub or Cloud Tasks dispatch endpoint
  if (req.method === "POST" && req.url === "/tasks/process") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", async () => {
      try {
        const payload = JSON.parse(body || "{}");
        // Extract trace headers from HTTP request if present
        const traceparentHeader =
          (req.headers["traceparent"] as string | undefined) ||
          (req.headers["x-trace-id"] as string | undefined);
        const sentryTraceHeader = req.headers["sentry-trace"] as string | undefined;
        const baggageHeader = req.headers["baggage"] as string | undefined;

        const traceContext = getOrCreateTrace(traceparentHeader);

        const job: WorkerJob = {
          jobId: payload.jobId || `job_${Date.now()}`,
          step: payload.step || "reserve",
          provider: payload.provider,
          attempt: payload.attempt || 1,
          maxRetries: payload.maxRetries || 3,
          workspaceId: payload.workspaceId || "ws_default",
          payload: payload.data,
          traceContext: {
            traceparent: traceparentHeader || payload.traceparent || traceContext.traceparent,
            traceId: traceContext.traceId,
            sentryTrace: sentryTraceHeader || payload.sentryTrace,
            baggage: baggageHeader || payload.baggage,
          },
        };

        const result = await executeWorkerJob(job, async (activeJob) => {
          // Process job step
          if (activeJob.payload?.simulatedError === "policy") {
            throw new InsufficientCreditsError();
          }
          if (activeJob.payload?.simulatedError === "crash") {
            throw new Error(`Worker simulated failure during step ${activeJob.step}`);
          }
          return { processed: true, step: activeJob.step, at: new Date().toISOString() };
        });

        res.setHeader("x-trace-id", traceContext.traceId);
        res.writeHead(result.success ? 200 : 500, { "Content-Type": "application/json" });
        res.end(JSON.stringify(result));
      } catch (err: unknown) {
        const error = err instanceof Error ? err : new Error(String(err));
        Sentry.captureException(error);
        logger.error("job.enqueue.failed", { err: error });
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});

// Start listening if not running inside a unit test runner
if (process.env.NODE_ENV !== "test") {
  server.listen(PORT, () => {
    logger.info("system.startup.success", {
      port: PORT,
      sentryEnabled: isWorkerSentryEnabled,
      service: "worker",
    });
  });
}

/**
 * Graceful termination handler for Cloud Run SIGTERM / SIGINT
 */
async function handleShutdown(signal: string) {
  logger.info("system.shutdown.started", { signal });

  // Close HTTP server to stop accepting new requests
  server.close();

  try {
    // Flush all pending Sentry events before Cloud Run container terminates
    const flushed = await flushWorkerSentry(2000);
    logger.info("system.shutdown.completed", { flushed });
  } catch (err) {
    logger.error("system.shutdown.completed", { err });
  }

  process.exit(0);
}

// Hook Cloud Run shutdown signals
process.on("SIGTERM", () => handleShutdown("SIGTERM"));
process.on("SIGINT", () => handleShutdown("SIGINT"));

// Global safety nets
process.on("uncaughtException", async (err) => {
  logger.fatal("system.shutdown.completed", { err });
  if (isWorkerSentryEnabled) {
    Sentry.captureException(err);
    await flushWorkerSentry(2000);
  }
  process.exit(1);
});

process.on("unhandledRejection", async (reason) => {
  logger.error("system.shutdown.completed", { err: reason });
  if (isWorkerSentryEnabled) {
    Sentry.captureException(reason instanceof Error ? reason : new Error(String(reason)));
    await flushWorkerSentry(2000);
  }
});

export { server, executeWorkerJob, PolicyRejectionError, InsufficientCreditsError };
