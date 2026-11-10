/**
 * Error codes and their HTTP status mappings.
 *
 * These are stable machine keys — never change a code once it is in production
 * as clients (mobile, web, workers) hardcode them for i18n and retry logic.
 */
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Error code registry
// ---------------------------------------------------------------------------

export const ERROR_CODES = [
  'validation_failed',
  'unauthenticated',
  'forbidden',
  'not_found',
  'conflict',
  'insufficient_credits',
  'rate_limited',
  'provider_unavailable',
  'payment_failed',
  'upload_failed',
  'moderation_blocked',
  'quote_expired',
  'idempotency_mismatch',
  'unsupported_schema_version',
  'unknown',
] as const;

export const ErrorCodeSchema = z.enum(ERROR_CODES).describe(
  'Stable machine-readable error code. Never changes after first release.'
);

export type ErrorCode = z.infer<typeof ErrorCodeSchema>;

// ---------------------------------------------------------------------------
// HTTP status mapping
// ---------------------------------------------------------------------------

export const ERROR_CODE_HTTP_STATUS: Readonly<Record<ErrorCode, number>> = {
  validation_failed: 422,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  insufficient_credits: 402,
  rate_limited: 429,
  provider_unavailable: 503,
  payment_failed: 402,
  upload_failed: 422,
  moderation_blocked: 451,
  quote_expired: 409,
  idempotency_mismatch: 409,
  unsupported_schema_version: 422,
  unknown: 500,
} as const;

/** Returns the HTTP status code for a given error code. */
export function httpStatusFor(code: ErrorCode): number {
  return ERROR_CODE_HTTP_STATUS[code];
}

/** Returns true if the error code indicates a client error (4xx). */
export function isClientError(code: ErrorCode): boolean {
  return httpStatusFor(code) < 500;
}

/** Returns true if the error code indicates the request is retryable. */
export function isRetryable(code: ErrorCode): boolean {
  return (
    code === 'rate_limited' ||
    code === 'provider_unavailable' ||
    code === 'unknown'
  );
}
