// ─────────────────────────────────────────────────────────────
// @sameface/logger — Enterprise Structured Logger
// Zero heavy dependencies. Cloud Logging compatible.
// Automatic trace propagation via AsyncLocalStorage.
// Safe-by-default PII scrubbing and never-throw guarantee.
// ─────────────────────────────────────────────────────────────

import { getContext } from "./context";
import { getOrCreateTrace } from "./trace";
import { hashId } from "./hash";
import { scrub, scrubToJSON, serializeError } from "./scrub";
import { KnownEvent, isStandardEventPattern } from "./events";

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";
export type LogSeverity = "DEBUG" | "INFO" | "WARNING" | "ERROR" | "CRITICAL";
export type LogOutcome = "success" | "failure" | "retry" | "skipped";

const SEVERITY_MAP: Record<LogLevel, LogSeverity> = {
  debug: "DEBUG",
  info: "INFO",
  warn: "WARNING",
  error: "ERROR",
  fatal: "CRITICAL",
};

const LOG_LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  fatal: 50,
};

export interface LogFields {
  err?: unknown;
  error?: unknown;
  userId?: string;
  uid?: string;
  userHash?: string;
  workspaceId?: string;
  jobId?: string;
  step?: string;
  provider?: string;
  attempt?: number;
  outcome?: LogOutcome;
  durationMs?: number;
  costUnits?: number;
  errorCode?: string;
  requestId?: string;
  [key: string]: unknown;
}

export interface StructuredLogLine {
  timestamp: string;
  severity: LogSeverity;
  level: LogLevel;
  message: string;
  service: string;
  environment: string;
  release: string;
  traceId: string;
  spanId: string;
  requestId?: string;
  userHash?: string;
  workspaceId?: string;
  jobId?: string;
  step?: string;
  provider?: string;
  attempt?: number;
  outcome?: LogOutcome;
  durationMs?: number;
  costUnits?: number;
  errorCode?: string;
  "logging.googleapis.com/trace"?: string;
  ctx: Record<string, unknown>;
}

// Known top-level fields extracted directly; all other fields move to `ctx`
const KNOWN_TOP_LEVEL_KEYS = new Set([
  "err",
  "error",
  "userId",
  "uid",
  "userHash",
  "workspaceId",
  "jobId",
  "step",
  "provider",
  "attempt",
  "outcome",
  "durationMs",
  "costUnits",
  "errorCode",
  "requestId",
]);

export interface LoggerOptions {
  boundFields?: Record<string, unknown>;
  minLevel?: LogLevel;
}

/**
 * ANSI color helpers for local development terminal readability
 */
const COLORS = {
  reset: "\x1b[0m",
  dim: "\x1b[2m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  magenta: "\x1b[35m",
  bgRed: "\x1b[41m\x1b[37m",
  bold: "\x1b[1m",
};

export class Logger {
  private readonly boundFields: Record<string, unknown>;
  private readonly minLevel: LogLevel;

  constructor(options: LoggerOptions = {}) {
    this.boundFields = options.boundFields || {};
    this.minLevel =
      options.minLevel ||
      ((process.env.LOG_LEVEL?.toLowerCase() as LogLevel) || "info");
  }

  /**
   * Create a child logger with bound fields (e.g. { module: "credits" }).
   */
  child(boundFields: Record<string, unknown>): Logger {
    return new Logger({
      boundFields: { ...this.boundFields, ...boundFields },
      minLevel: this.minLevel,
    });
  }

  /**
   * Measure execution time of a synchronous or asynchronous function.
   * Logs outcome on completion or failure, and rethrows any error.
   */
  async time<T>(
    event: KnownEvent | string,
    fn: () => Promise<T> | T,
    fields?: LogFields
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const durationMs = Date.now() - start;
      this.info(event, { ...fields, durationMs, outcome: "success" });
      return result;
    } catch (err: unknown) {
      const durationMs = Date.now() - start;
      const errorCode =
        (err as Record<string, unknown>)?.code ||
        (err as Record<string, unknown>)?.status ||
        "ERROR";

      this.error(event, {
        ...fields,
        err,
        durationMs,
        errorCode: String(errorCode),
        outcome: "failure",
      });
      throw err;
    }
  }

  debug(event: KnownEvent | string, fields?: LogFields): void {
    this.log("debug", event, fields);
  }

  info(event: KnownEvent | string, fields?: LogFields): void {
    this.log("info", event, fields);
  }

  warn(event: KnownEvent | string, fields?: LogFields): void {
    this.log("warn", event, fields);
  }

  error(event: KnownEvent | string, fields?: LogFields): void {
    this.log("error", event, fields);
  }

  fatal(event: KnownEvent | string, fields?: LogFields): void {
    this.log("fatal", event, fields);
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVEL_PRIORITY[level] >= LOG_LEVEL_PRIORITY[this.minLevel];
  }

  private log(level: LogLevel, event: string, fields: LogFields = {}): void {
    if (!this.shouldLog(level)) return;

    try {
      const env = process.env.APP_ENV || process.env.NODE_ENV || "development";
      const isDev = env === "development" || env === "test";

      // 1. Resolve trace and span context
      const asyncCtx = getContext();
      let traceId = asyncCtx?.traceId;
      let spanId = asyncCtx?.spanId;

      if (!traceId || !spanId) {
        const fallback = getOrCreateTrace();
        traceId = traceId || fallback.traceId;
        spanId = spanId || fallback.spanId;
      }

      // 2. Merge bound fields with call-site fields
      const combined = { ...this.boundFields, ...fields };

      // 3. Extract top-level known fields
      const rawUser = combined.userId || combined.uid || asyncCtx?.userHash;
      const userHash =
        typeof rawUser === "string"
          ? rawUser.startsWith("hash_") || rawUser.length === 16
            ? rawUser
            : hashId(rawUser)
          : undefined;

      const workspaceId =
        (combined.workspaceId as string | undefined) ||
        (asyncCtx?.workspaceId as string | undefined);

      const jobId =
        (combined.jobId as string | undefined) ||
        (asyncCtx?.jobId as string | undefined);

      const step =
        (combined.step as string | undefined) ||
        (asyncCtx?.step as string | undefined);

      const provider =
        (combined.provider as string | undefined) ||
        (asyncCtx?.provider as string | undefined);

      const attempt =
        typeof combined.attempt === "number"
          ? combined.attempt
          : typeof asyncCtx?.attempt === "number"
          ? asyncCtx.attempt
          : undefined;

      const outcome = combined.outcome as LogOutcome | undefined;
      const durationMs =
        typeof combined.durationMs === "number" ? combined.durationMs : undefined;
      const costUnits =
        typeof combined.costUnits === "number" ? combined.costUnits : undefined;

      let errorCode = combined.errorCode as string | undefined;

      const requestId =
        (combined.requestId as string | undefined) ||
        (asyncCtx?.requestId as string | undefined);

      // 4. Construct scrubbed ctx for all remaining fields
      const ctx: Record<string, unknown> = {};

      for (const [key, value] of Object.entries(combined)) {
        if (!KNOWN_TOP_LEVEL_KEYS.has(key)) {
          ctx[key] = value;
        }
      }

      // Handle err / error property
      const rawErr = combined.err || combined.error;
      if (rawErr) {
        ctx["error"] = serializeError(rawErr);
        if (!errorCode && typeof (rawErr as Record<string, unknown>).code === "string") {
          errorCode = String((rawErr as Record<string, unknown>).code);
        }
      }

      const service = process.env.SERVICE_NAME || (process.env.NEXT_RUNTIME ? "web" : "worker");
      const release =
        process.env.VERCEL_GIT_COMMIT_SHA ||
        process.env.GITHUB_SHA ||
        process.env.GIT_SHA ||
        "local";

      const gcpProject = process.env.GCP_PROJECT;

      const entry: StructuredLogLine = {
        timestamp: new Date().toISOString(),
        severity: SEVERITY_MAP[level],
        level,
        message: event,
        service,
        environment: env,
        release,
        traceId,
        spanId,
        ...(requestId ? { requestId } : {}),
        ...(userHash ? { userHash } : {}),
        ...(workspaceId ? { workspaceId } : {}),
        ...(jobId ? { jobId } : {}),
        ...(step ? { step } : {}),
        ...(provider ? { provider } : {}),
        ...(attempt !== undefined ? { attempt } : {}),
        ...(outcome ? { outcome } : {}),
        ...(durationMs !== undefined ? { durationMs } : {}),
        ...(costUnits !== undefined ? { costUnits } : {}),
        ...(errorCode ? { errorCode } : {}),
        ...(service === "worker" && gcpProject
          ? { "logging.googleapis.com/trace": `projects/${gcpProject}/traces/${traceId}` }
          : {}),
        ctx: (scrub(ctx) as Record<string, unknown>) || {},
      };

      // 5. Output handling
      if (isDev && process.env.LOG_FORMAT !== "json") {
        this.writeDevLine(entry);
      } else {
        this.writeJsonLine(entry);
      }
    } catch {
      // Failsafe: Logging must NEVER crash the process
      try {
        const fallback = JSON.stringify({
          timestamp: new Date().toISOString(),
          severity: "ERROR",
          level: "error",
          message: "logger.failsafe.triggered",
          originalEvent: String(event).slice(0, 100),
        });
        process.stdout.write(fallback + "\n");
      } catch {
        // Absolute silence if even stdout fails
      }
    }
  }

  private writeJsonLine(entry: StructuredLogLine): void {
    const json = scrubToJSON(entry);
    // Non-blocking stdout write
    process.stdout.write(json + "\n");
  }

  private writeDevLine(entry: StructuredLogLine): void {
    const levelColors: Record<LogLevel, string> = {
      debug: COLORS.magenta,
      info: COLORS.cyan,
      warn: COLORS.yellow,
      error: COLORS.red,
      fatal: COLORS.bgRed,
    };

    const color = levelColors[entry.level] || COLORS.cyan;
    const badge = `${color}${COLORS.bold}[${entry.level.toUpperCase().padEnd(5)}]${COLORS.reset}`;
    const time = `${COLORS.dim}${entry.timestamp.split("T")[1].replace("Z", "")}${COLORS.reset}`;
    const event = `${COLORS.bold}${entry.message}${COLORS.reset}`;
    const trace = `${COLORS.dim}trace=${entry.traceId.slice(0, 8)}...${COLORS.reset}`;

    const parts: string[] = [time, badge, event];

    if (entry.durationMs !== undefined) {
      parts.push(`${COLORS.green}${entry.durationMs}ms${COLORS.reset}`);
    }
    if (entry.outcome) {
      parts.push(`outcome=${entry.outcome}`);
    }
    if (entry.step) {
      parts.push(`step=${entry.step}`);
    }
    if (entry.jobId) {
      parts.push(`job=${entry.jobId}`);
    }
    parts.push(trace);

    const hasCtx = Object.keys(entry.ctx).length > 0;
    if (hasCtx) {
      parts.push(`\n  ${COLORS.dim}ctx:${COLORS.reset} ${JSON.stringify(entry.ctx)}`);
    }

    process.stdout.write(parts.join(" ") + "\n");
  }
}

/**
 * Default singleton logger instance
 */
export const logger = new Logger();
