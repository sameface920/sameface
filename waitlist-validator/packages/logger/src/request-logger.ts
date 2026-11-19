// ─────────────────────────────────────────────────────────────
// @sameface/logger — Next.js Request Logging Wrapper
// Wraps Route Handlers and Server Actions with distributed trace context.
// Logs one access line per request with route pattern, method, status, duration.
// Never logs raw URLs, query strings, or request/response bodies.
// ─────────────────────────────────────────────────────────────

import { runWithContext } from "./context";
import { getOrCreateTrace, formatTraceparent } from "./trace";
import { logger } from "./logger";

const HEALTH_CHECK_ROUTES = new Set([
  "/health",
  "/healthz",
  "/api/health",
  "/api/healthz",
  "/favicon.ico",
  "/robots.txt",
]);

/**
 * Clean a URL into a safe route pattern without leaking query strings or IDs.
 * Converts UUIDs, numeric IDs, and hashes to dynamic parameter tokens like [id].
 */
export function sanitizeRoutePattern(rawUrl: string): string {
  try {
    const url = new URL(rawUrl, "http://localhost");
    let pathname = url.pathname;

    // Replace UUIDs
    pathname = pathname.replace(
      /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/g,
      "[id]"
    );
    // Replace hex tokens (20+ chars)
    pathname = pathname.replace(/\b[0-9a-fA-F]{20,}\b/g, "[token]");
    // Replace numeric segments
    pathname = pathname.replace(/\/\d+(?=\/|$)/g, "/[id]");

    return pathname;
  } catch {
    return "/unknown_route";
  }
}

export interface RequestLoggingOptions {
  routePattern?: string;
  skipHealthChecks?: boolean;
}

/**
 * Route handler & Server Action wrapper.
 * Logs access metrics and binds AsyncLocalStorage trace context.
 */
export function withRequestLogging<TArgs extends unknown[], TReturn>(
  handler: (...args: TArgs) => Promise<TReturn> | TReturn,
  options: RequestLoggingOptions = {}
): (...args: TArgs) => Promise<TReturn> {
  return async function wrappedHandler(...args: TArgs): Promise<TReturn> {
    const firstArg = args[0] as Record<string, unknown> | undefined;

    // Extract request info if first argument is a Request/NextRequest
    let method = "ACTION";
    let rawUrl = options.routePattern || "/server-action";
    let incomingTraceparent: string | null = null;
    let requestId: string | undefined;

    if (firstArg && typeof firstArg === "object") {
      if (typeof firstArg.method === "string") {
        method = firstArg.method.toUpperCase();
      }
      if (typeof firstArg.url === "string") {
        rawUrl = firstArg.url;
      }
      // Inspect headers
      if (firstArg.headers && typeof (firstArg.headers as any).get === "function") {
        const headers = firstArg.headers as Headers;
        incomingTraceparent = headers.get("traceparent") || headers.get("x-trace-id");
        requestId = headers.get("x-request-id") || undefined;
      }
    }

    const route = sanitizeRoutePattern(rawUrl);

    // Skip health check routes if requested
    if (options.skipHealthChecks !== false && HEALTH_CHECK_ROUTES.has(route)) {
      return handler(...args);
    }

    const trace = getOrCreateTrace(incomingTraceparent);
    const start = Date.now();

    return runWithContext(
      {
        traceId: trace.traceId,
        spanId: trace.spanId,
        requestId,
      },
      async () => {
        try {
          const result = await handler(...args);
          const durationMs = Date.now() - start;

          // If result is a Response object, inspect status and inject x-trace-id
          let status = 200;
          if (result && typeof result === "object" && "status" in result) {
            const anyResult = result as unknown as {
              status?: number;
              headers?: { set?: (k: string, v: string) => void };
            };
            status = Number(anyResult.status) || 200;
            try {
              anyResult.headers?.set?.("x-trace-id", trace.traceId);
              anyResult.headers?.set?.("traceparent", trace.traceparent);
            } catch {
              // Response headers might be immutable in some environments
            }
          }

          const outcome = status < 400 ? "success" : "failure";

          logger.info("request.access.completed", {
            method,
            route,
            status,
            durationMs,
            outcome,
          });

          return result;
        } catch (err: unknown) {
          const durationMs = Date.now() - start;
          const status = (err as Record<string, unknown>)?.status || 500;

          logger.error("request.access.failed", {
            method,
            route,
            status: Number(status),
            durationMs,
            outcome: "failure",
            err,
          });

          throw err;
        }
      }
    );
  };
}
