// ─────────────────────────────────────────────────────────────
// @sameface/logger — Public Package API
// ─────────────────────────────────────────────────────────────

// Core Logger
export {
  Logger,
  logger,
  type LogLevel,
  type LogSeverity,
  type LogOutcome,
  type LogFields,
  type StructuredLogLine,
  type LoggerOptions,
} from "./logger";

// Execution Context & Trace Retrieval
export {
  runWithContext,
  runWithSpan,
  getContext,
  getTraceId,
  type LogContext,
} from "./context";

// W3C Distributed Tracing
export {
  generateTraceId,
  generateSpanId,
  formatTraceparent,
  parseTraceparent,
  getOrCreateTrace,
  injectTraceContext,
  detectActiveTracing,
  type TraceContext,
} from "./trace";

// HMAC-SHA256 Hasher
export {
  hashId,
  hashIdFull,
  _resetSaltForTest,
} from "./hash";

// PII Scrubber
export {
  scrub,
  scrubToJSON,
  scrubString,
  serializeError,
  addSensitiveKeys,
} from "./scrub";

// Typed Event Registry
export {
  KNOWN_EVENTS,
  type KnownEvent,
  EVENT_PATTERN,
  isStandardEventPattern,
  assertValidEvent,
} from "./events";

// HTTP Request & Next.js Logging Wrappers
export {
  withRequestLogging,
  sanitizeRoutePattern,
  type RequestLoggingOptions,
} from "./request-logger";
