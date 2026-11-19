import { Sentry, isWorkerSentryEnabled } from "./sentry";
import {
  logger,
  runWithContext,
  getOrCreateTrace,
  generateSpanId,
  hashId,
} from "@sameface/logger";

/**
 * Worker Job payload interface
 */
export interface WorkerJob {
  jobId: string;
  step: "reserve" | "commit" | "release" | "generate" | "render" | "dispatch" | string;
  provider?: string; // e.g. "openai", "replicate", "fal-ai", "elevenlabs"
  attempt: number;
  maxRetries?: number;
  workspaceId: string;
  payload?: Record<string, unknown>;
  traceContext?: {
    traceparent?: string;
    traceId?: string;
    sentryTrace?: string;
    baggage?: string;
  };
}

/**
 * Expected Policy Rejection Error
 * These represent expected business logic decisions (e.g. insufficient credits, moderation, rate limits)
 * and MUST NOT be captured as operational errors in Sentry.
 */
export class PolicyRejectionError extends Error {
  public readonly isPolicyRejection = true;
  public readonly code: string;

  constructor(message: string, code: string = "policy_rejection") {
    super(message);
    this.name = "PolicyRejectionError";
    this.code = code;
    Object.setPrototypeOf(this, PolicyRejectionError.prototype);
  }
}

/**
 * Insufficient Credits Error (specific policy rejection affecting credit ledger)
 */
export class InsufficientCreditsError extends PolicyRejectionError {
  constructor(message: string = "User has insufficient credits to complete this generation step") {
    super(message, "insufficient_credits");
    this.name = "InsufficientCreditsError";
    Object.setPrototypeOf(this, InsufficientCreditsError.prototype);
  }
}

/**
 * Check if an error represents an expected policy rejection
 */
export function isPolicyRejection(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as Record<string, unknown>;

  if (err instanceof PolicyRejectionError || err.isPolicyRejection === true) {
    return true;
  }

  if (err.code === "insufficient_credits" || err.code === "policy_rejection" || err.code === "content_policy_violation") {
    return true;
  }

  const message = typeof err.message === "string" ? err.message.toLowerCase() : "";
  if (
    message.includes("insufficient credits") ||
    message.includes("content policy") ||
    message.includes("moderation blocked")
  ) {
    return true;
  }

  return false;
}

/**
 * Result of job execution
 */
export interface JobExecutionResult<T> {
  success: boolean;
  data?: T;
  error?: Error;
  status: "completed" | "retryable_failure" | "final_failure" | "policy_rejected";
  sentryEventId?: string;
  traceId?: string;
}

/**
 * Execute a background worker job with distributed tracing, contextual tagging, and Sentry monitoring.
 * Wraps each step in runWithContext with jobId, step, provider, and attempt.
 */
export async function executeWorkerJob<T>(
  job: WorkerJob,
  task: (job: WorkerJob) => Promise<T>
): Promise<JobExecutionResult<T>> {
  const maxRetries = job.maxRetries ?? 3;
  const isRetryable = job.attempt < maxRetries;
  const hashedWorkspace = hashId(job.workspaceId);

  // 1. Resolve distributed trace context: incoming traceparent or sentryTrace
  const incomingTrace =
    job.traceContext?.traceparent ||
    job.traceContext?.sentryTrace ||
    job.traceContext?.traceId;
  const trace = getOrCreateTrace(incomingTrace);
  const stepSpanId = generateSpanId();

  // 2. Wrap execution in AsyncLocalStorage context for structured logging
  return await runWithContext(
    {
      traceId: trace.traceId,
      spanId: stepSpanId,
      jobId: job.jobId,
      step: job.step,
      provider: job.provider,
      attempt: job.attempt,
      workspaceId: hashedWorkspace,
    },
    async () => {
      logger.info("job.step.started", {
        jobId: job.jobId,
        step: job.step,
        provider: job.provider,
        attempt: job.attempt,
        workspaceId: hashedWorkspace,
      });

      const startTime = Date.now();

      // Sentry execution scope
      const runWithScope = async (): Promise<JobExecutionResult<T>> => {
        return await Sentry.withScope(async (scope) => {
          scope.setTag("jobId", job.jobId);
          scope.setTag("step", job.step);
          if (job.provider) {
            scope.setTag("provider", job.provider);
          }
          scope.setTag("attempt", String(job.attempt));
          scope.setTag("maxRetries", String(maxRetries));
          scope.setTag("workspaceId", hashedWorkspace);

          if (["reserve", "commit", "release"].includes(job.step)) {
            scope.setTag("ledger_critical", "true");
          }

          scope.setContext("job_details", {
            jobId: job.jobId,
            step: job.step,
            attempt: job.attempt,
            provider: job.provider || "internal",
          });

          try {
            const result = await task(job);
            const durationMs = Date.now() - startTime;

            logger.info("job.step.completed", {
              jobId: job.jobId,
              step: job.step,
              provider: job.provider,
              attempt: job.attempt,
              durationMs,
              outcome: "success",
            });

            return {
              success: true,
              data: result,
              status: "completed",
              traceId: trace.traceId,
            };
          } catch (rawError: unknown) {
            const durationMs = Date.now() - startTime;
            const error = rawError instanceof Error ? rawError : new Error(String(rawError));

            // Expected policy rejections
            if (isPolicyRejection(error)) {
              logger.warn("credits.balance.insufficient", {
                jobId: job.jobId,
                step: job.step,
                durationMs,
                outcome: "skipped",
                err: error,
              });

              Sentry.addBreadcrumb({
                category: "worker.policy",
                message: `Job ${job.jobId} step ${job.step} rejected by policy: ${error.message}`,
                level: "info",
                data: {
                  jobId: job.jobId,
                  step: job.step,
                  code: (error as PolicyRejectionError).code || "policy_rejection",
                },
              });

              return {
                success: false,
                error,
                status: "policy_rejected",
                traceId: trace.traceId,
              };
            }

            // Operational error handling
            let sentryEventId: string | undefined;

            if (isWorkerSentryEnabled) {
              if (isRetryable) {
                scope.setLevel("warning");
                scope.setTag("failure_type", "retryable");
                sentryEventId = Sentry.captureException(error, {
                  level: "warning",
                  tags: {
                    jobId: job.jobId,
                    step: job.step,
                    attempt: String(job.attempt),
                    workspaceId: hashedWorkspace,
                    ...(job.provider ? { provider: job.provider } : {}),
                  },
                });

                logger.warn("job.step.retried", {
                  jobId: job.jobId,
                  step: job.step,
                  provider: job.provider,
                  attempt: job.attempt,
                  durationMs,
                  outcome: "retry",
                  err: error,
                });
              } else {
                scope.setLevel("error");
                scope.setTag("failure_type", "final_failure");
                sentryEventId = Sentry.captureException(error, {
                  level: "error",
                  tags: {
                    jobId: job.jobId,
                    step: job.step,
                    attempt: String(job.attempt),
                    workspaceId: hashedWorkspace,
                    ...(job.provider ? { provider: job.provider } : {}),
                  },
                });

                logger.error("job.step.failed", {
                  jobId: job.jobId,
                  step: job.step,
                  provider: job.provider,
                  attempt: job.attempt,
                  durationMs,
                  outcome: "failure",
                  err: error,
                });
              }
            } else {
              logger.error("job.step.failed", {
                jobId: job.jobId,
                step: job.step,
                provider: job.provider,
                attempt: job.attempt,
                durationMs,
                outcome: isRetryable ? "retry" : "failure",
                err: error,
              });
            }

            return {
              success: false,
              error,
              status: isRetryable ? "retryable_failure" : "final_failure",
              sentryEventId,
              traceId: trace.traceId,
            };
          }
        });
      };

      // Continue Sentry trace if context provided
      if (job.traceContext?.sentryTrace) {
        return await Sentry.continueTrace(
          {
            sentryTrace: job.traceContext.sentryTrace,
            baggage: job.traceContext.baggage,
          },
          async () => {
            return await Sentry.startSpan(
              {
                name: `worker.job ${job.step}`,
                op: "worker.job",
                attributes: {
                  "job.id": job.jobId,
                  "job.step": job.step,
                  "job.attempt": job.attempt,
                },
              },
              runWithScope
            );
          }
        );
      }

      return await Sentry.startSpan(
        {
          name: `worker.job ${job.step}`,
          op: "worker.job",
          attributes: {
            "job.id": job.jobId,
            "job.step": job.step,
            "job.attempt": job.attempt,
          },
        },
        runWithScope
      );
    }
  );
}
