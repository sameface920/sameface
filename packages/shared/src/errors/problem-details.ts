/**
 * RFC 9457 Problem Details schema + FieldError extensions.
 */
import { z } from 'zod';
import { ErrorCodeSchema } from './codes.js';

// ---------------------------------------------------------------------------
// Field errors (returned inside validation_failed responses)
// ---------------------------------------------------------------------------

/**
 * Per-field error: a list of STABLE error message keys (not English sentences).
 * Consumers translate these keys with next-intl or similar.
 *
 * Example: { "email": ["string.email"], "script": ["string.too_long"] }
 */
export const FieldErrorsSchema = z
  .record(z.string(), z.array(z.string()))
  .describe('Map of field path → list of stable error key strings.');

export type FieldErrors = z.infer<typeof FieldErrorsSchema>;

// ---------------------------------------------------------------------------
// Problem Details (RFC 9457)
// ---------------------------------------------------------------------------

/**
 * RFC 9457 Problem Details with Sameface extensions.
 *
 * Required fields: type, title, status, code
 * Optional: detail, traceId, extensions
 */
export const ProblemDetailsSchema = z
  .object({
    /** URI that identifies the problem type (can be a docs URL). */
    type: z
      .string()
      .url()
      .or(z.literal('about:blank'))
      .describe('URI identifying the problem type (RFC 9457).'),

    /** Short, human-readable summary (English, stable across requests). */
    title: z.string().min(1).max(200).describe('Short human-readable title.'),

    /** HTTP status code. */
    status: z.number().int().min(100).max(599).describe('HTTP status code.'),

    /** Sameface stable error code. */
    code: ErrorCodeSchema.describe('Sameface error code.'),

    /** Human-readable explanation (may vary per request). */
    detail: z.string().max(1_000).optional().describe('Request-specific detail.'),

    /** Distributed trace ID (32 hex chars). */
    traceId: z.string().optional().describe('Trace ID for log correlation.'),

    /** Extensions: validation errors, retry hints, etc. */
    extensions: z
      .object({
        /** Field-level validation errors. Present when code === "validation_failed". */
        fieldErrors: FieldErrorsSchema.optional(),

        /** Required fields (for forbidden/not_found context). */
        required: z.array(z.string()).optional(),

        /** Available resources (for conflict context). */
        available: z.number().int().min(0).optional(),

        /** Client should retry after this many seconds. */
        retryAfterSeconds: z.number().int().min(1).optional(),
      })
      .optional()
      .describe('Sameface problem detail extensions.'),
  })
  .describe('RFC 9457 Problem Details with Sameface extensions.');

export type ProblemDetails = z.infer<typeof ProblemDetailsSchema>;

// ---------------------------------------------------------------------------
// Builder helper (pure, server or worker calls this)
// ---------------------------------------------------------------------------

export interface ProblemDetailsOptions {
  code: z.infer<typeof ErrorCodeSchema>;
  title: string;
  status: number;
  type?: string;
  detail?: string;
  traceId?: string;
  fieldErrors?: FieldErrors;
  retryAfterSeconds?: number;
}

export function buildProblemDetails(opts: ProblemDetailsOptions): ProblemDetails {
  return {
    type: opts.type ?? 'about:blank',
    title: opts.title,
    status: opts.status,
    code: opts.code,
    detail: opts.detail,
    traceId: opts.traceId,
    extensions:
      opts.fieldErrors != null || opts.retryAfterSeconds != null
        ? {
            fieldErrors: opts.fieldErrors,
            retryAfterSeconds: opts.retryAfterSeconds,
          }
        : undefined,
  };
}
