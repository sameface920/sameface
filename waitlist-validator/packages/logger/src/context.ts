// ─────────────────────────────────────────────────────────────
// @sameface/logger — Execution Context (AsyncLocalStorage)
// Holds request, queue, and background job contexts across async hops.
// ─────────────────────────────────────────────────────────────

import { AsyncLocalStorage } from "async_hooks";
import { getOrCreateTrace, generateSpanId, detectActiveTracing } from "./trace";

export interface LogContext {
  traceId: string;
  spanId: string;
  requestId?: string;
  userHash?: string;
  workspaceId?: string;
  jobId?: string;
  step?: string;
  provider?: string;
  attempt?: number;
  [key: string]: unknown;
}

const asyncLocalStorage = new AsyncLocalStorage<LogContext>();

/**
 * Retrieve the current active log context from AsyncLocalStorage.
 */
export function getContext(): LogContext | undefined {
  return asyncLocalStorage.getStore();
}

/**
 * Retrieve the active trace ID.
 * Priority:
 * 1. Current AsyncLocalStorage context (server)
 * 2. Active Sentry or OpenTelemetry span (server or client)
 * 3. Browser window / DOM meta tag (client)
 * 4. Undefined
 *
 * Used by error pages (e.g. global-error.tsx) so users can share trace IDs with support.
 */
export function getTraceId(): string | undefined {
  const ctx = getContext();
  if (ctx?.traceId) return ctx.traceId;

  const active = detectActiveTracing();
  if (active?.traceId) return active.traceId;

  const globalAny = globalThis as Record<string, any>;
  if (typeof globalAny.window !== "undefined") {
    if (globalAny.window.__TRACE_ID__) return globalAny.window.__TRACE_ID__;
    if (typeof globalAny.document !== "undefined") {
      const meta = globalAny.document.querySelector?.('meta[name="trace-id"]');
      if (meta) {
        const content = meta.getAttribute?.("content");
        if (content) return content;
      }
    }
  }

  return undefined;
}


/**
 * Run a synchronous or asynchronous function within a scoped log context.
 * Automatically inherits existing parent context fields (such as traceId),
 * and creates a new spanId if not explicitly provided.
 */
export function runWithContext<R>(
  partialCtx: Partial<LogContext>,
  fn: () => R
): R {
  const parent = getContext();

  const traceId = partialCtx.traceId || parent?.traceId || getOrCreateTrace().traceId;
  const spanId = partialCtx.spanId || generateSpanId();

  const mergedContext: LogContext = {
    ...parent,
    ...partialCtx,
    traceId,
    spanId,
  };

  return asyncLocalStorage.run(mergedContext, fn);
}

/**
 * Helper to create a child context with a fresh span for sub-operations.
 */
export function runWithSpan<R>(
  spanName: string,
  extra: Partial<LogContext>,
  fn: () => R
): R {
  return runWithContext(
    {
      ...extra,
      spanId: generateSpanId(),
      step: spanName,
    },
    fn
  );
}
