// ─────────────────────────────────────────────────────────────
// @sameface — Distributed Queue Job Enqueuer
// Injects W3C traceparent, jobId, and workspaceId into message attributes
// and correlates trace IDs across the web app and Cloud Run worker.
// ─────────────────────────────────────────────────────────────

import { logger, getContext, getOrCreateTrace } from "@sameface/logger";

export interface EnqueueJobOptions {
  jobId?: string;
  step: "reserve" | "commit" | "release" | "generate" | "render" | "dispatch" | string;
  workspaceId: string;
  provider?: string;
  payload?: Record<string, unknown>;
  maxRetries?: number;
}

export interface QueueMessage {
  attributes: {
    traceparent: string;
    traceId: string;
    jobId: string;
    workspaceId: string;
  };
  jobDocument: {
    jobId: string;
    step: string;
    workspaceId: string;
    traceId: string;
    status: "queued" | "processing" | "completed" | "failed";
    createdAt: string;
    payload?: Record<string, unknown>;
  };
}

/**
 * Enqueue a background job for processing by the Cloud Run worker.
 * Attaches the active W3C traceparent and stores traceId on the job record.
 */
export async function enqueueJob(options: EnqueueJobOptions): Promise<QueueMessage> {
  const activeCtx = getContext();
  const trace = getOrCreateTrace(activeCtx?.traceId);

  const jobId = options.jobId || `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const workspaceId = options.workspaceId;

  // 1. Queue message attributes carrying distributed trace context
  const attributes = {
    traceparent: trace.traceparent,
    traceId: trace.traceId,
    jobId,
    workspaceId,
  };

  // 2. Job document with traceId persisted for auditability
  const jobDocument = {
    jobId,
    step: options.step,
    workspaceId,
    traceId: trace.traceId,
    status: "queued" as const,
    createdAt: new Date().toISOString(),
    payload: options.payload,
  };

  // 3. Log event
  logger.info("job.enqueue.success", {
    jobId,
    step: options.step,
    workspaceId,
    provider: options.provider,
    traceId: trace.traceId,
    outcome: "success",
  });

  return {
    attributes,
    jobDocument,
  };
}
