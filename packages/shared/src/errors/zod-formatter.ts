/**
 * Zod error formatter.
 *
 * Converts a ZodError into { fieldErrors: Record<path, stableKey[]> } where
 * every key is a STABLE machine key (never an English sentence).
 *
 * Clients translate these keys with next-intl; the API embeds them in
 * ProblemDetails.extensions.fieldErrors.
 *
 * Key format:  domain.reason
 * Examples:    "string.too_long", "number.not_int", "enum.invalid",
 *              "object.unknown_keys", "type.invalid", "custom.invalid"
 *
 * Zod 4 changes from Zod 3:
 *   - `invalid_string` is now `invalid_format` with `.format` (not `.validation`)
 *   - `not_finite` and `not_multiple_of` are gone — Infinity produces `invalid_type`
 *   - `unrecognized_keys` is now `unrecognized_keys` (unchanged)
 */
import { z } from 'zod';
import type { FieldErrors } from './problem-details.js';

// ---------------------------------------------------------------------------
// Issue → stable key mapping
// ---------------------------------------------------------------------------

function getStableKey(issue: any): string {
  switch (issue.code as string) {
    case 'invalid_type':
      return 'type.invalid';

    case 'invalid_literal':
      return 'type.invalid_literal';

    case 'too_small': {
      const t = issue.origin ?? issue.type;
      if (t === 'string') return 'string.too_short';
      if (t === 'number' || t === 'bigint' || t === 'int') return 'number.too_small';
      if (t === 'array') return 'array.too_short';
      if (t === 'set') return 'set.too_small';
      if (t === 'date') return 'date.too_early';
      return 'value.too_small';
    }

    case 'too_big': {
      const t = issue.origin ?? issue.type;
      if (t === 'string') return 'string.too_long';
      if (t === 'number' || t === 'bigint' || t === 'int') return 'number.too_large';
      if (t === 'array') return 'array.too_long';
      if (t === 'set') return 'set.too_large';
      if (t === 'date') return 'date.too_late';
      return 'value.too_large';
    }

    // Zod 4: format validations (email, url, uuid, regex, etc.) use invalid_format
    case 'invalid_format': {
      const fmt = (issue as unknown as { format: string }).format;
      if (fmt === 'email') return 'string.email';
      if (fmt === 'url') return 'string.url';
      if (fmt === 'uuid' || fmt === 'cuid' || fmt === 'cuid2' || fmt === 'ulid') return 'string.uuid';
      if (fmt === 'regex') return 'string.pattern';
      if (fmt === 'datetime') return 'string.datetime';
      if (fmt === 'ip' || fmt === 'ipv4' || fmt === 'ipv6') return 'string.ip';
      if (fmt === 'emoji') return 'string.emoji';
      if (fmt === 'base64') return 'string.base64';
      if (fmt === 'jwt') return 'string.jwt';
      return `string.format.${fmt}`;
    }

    // Zod 3 legacy (kept for forward compat if zod version differs in test env)
    case 'invalid_string': {
      const v = (issue as unknown as { validation: string }).validation;
      if (v === 'email') return 'string.email';
      if (v === 'url') return 'string.url';
      if (v === 'uuid') return 'string.uuid';
      if (v === 'regex') return 'string.pattern';
      if (v === 'datetime') return 'string.datetime';
      if (v === 'ip') return 'string.ip';
      return 'string.invalid';
    }

    case 'invalid_enum_value':
    case 'invalid_value':
      return 'enum.invalid';

    case 'unrecognized_keys':
      return 'object.unknown_keys';

    case 'invalid_union':
      return 'union.invalid';

    case 'invalid_union_discriminator':
      return 'union.discriminator_invalid';

    case 'invalid_arguments':
      return 'function.invalid_arguments';

    case 'invalid_return_type':
      return 'function.invalid_return_type';

    case 'invalid_date':
      return 'date.invalid';

    // Zod 3 only — removed in Zod 4; Infinity now produces invalid_type
    case 'not_multiple_of':
      return 'number.not_multiple_of';

    case 'not_finite':
      return 'number.not_finite';

    case 'custom': {
      // Custom refinements embed their stable key in params or message
      const params = issue.params as Record<string, unknown> | undefined;
      if (typeof params?.['key'] === 'string') return params['key'];
      // If the message is already a stable key (no spaces), pass it through
      if (issue.message && !issue.message.includes(' ')) return issue.message;
      return 'custom.invalid';
    }

    default:
      return 'unknown';
  }
}

// ---------------------------------------------------------------------------
// formatZodError
// ---------------------------------------------------------------------------

/**
 * Converts a ZodError to `{ fieldErrors: Record<string, string[]> }`.
 *
 * - Root-level issues use the path key `"_root"`.
 * - Nested paths are joined with `.` (e.g. `"credits.balance"`).
 * - Duplicate keys within the same path are deduplicated.
 */
export function formatZodError(error: z.ZodError): {
  fieldErrors: FieldErrors;
} {
  const fieldErrors: FieldErrors = {};

  for (const issue of error.issues) {
    const path = issue.path.length > 0 ? issue.path.join('.') : '_root';
    const key = getStableKey(issue);

    const existing = fieldErrors[path];
    if (existing === undefined) {
      fieldErrors[path] = [key];
    } else if (!existing.includes(key)) {
      existing.push(key);
    }
  }

  return { fieldErrors };
}

// ---------------------------------------------------------------------------
// Custom error map (for use with z.parse options)
// ---------------------------------------------------------------------------

/**
 * A Zod error map that returns stable machine keys instead of English messages.
 * Pass as: `schema.parse(data, { errorMap: stableErrorMap })`
 *
 * Note: We intentionally do NOT call z.setErrorMap() — that would be a
 * top-level side effect. Use this per-parse or in test setups.
 */
export const stableErrorMap: z.ZodErrorMap = (issue: any) => {
  const key = getStableKey(issue);
  return { message: key };
};
