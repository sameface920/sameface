/**
 * String primitives.
 *
 * Rules enforced on ALL string schemas here:
 *   1. .trim() — strip leading/trailing whitespace
 *   2. Unicode NFC normalization
 *   3. Reject null bytes (\0)
 *   4. Reject zero-width characters (U+200B, U+FEFF, etc.) in name fields
 *   5. Reject bidirectional override characters in name fields
 *   6. Reject control characters EXCEPT \n and \t in long-text fields
 *   7. NEVER silently truncate — reject if too long
 *   8. Max lengths come from limits.ts
 */
import { z } from 'zod';
import {
  NAME_MAX,
  TITLE_MAX,
  SLUG_MAX,
  SHORT_TEXT_MAX,
  LONG_TEXT_MAX,
  SCRIPT_MAX_CHARS,
} from '../limits.js';

// ---------------------------------------------------------------------------
// Dangerous character detection
// ---------------------------------------------------------------------------

/** Null bytes — never acceptable anywhere. */
const NULL_BYTE_RE = /\0/;

/**
 * Zero-width and invisible characters that could mask content.
 * U+200B ZWSP, U+200C ZWNJ, U+200D ZWJ, U+FEFF BOM/ZWNBSP,
 * U+2028 LS, U+2029 PS, U+00AD SHY.
 */
const ZERO_WIDTH_RE = /[\u200B\u200C\u200D\uFEFF\u2028\u2029\u00AD]/;

/**
 * Bidirectional override characters that can reverse displayed text.
 * U+202A–U+202E (LRE, RLE, PDF, LRO, RLO),
 * U+2066–U+2069 (LRI, RLI, FSI, PDI),
 * U+061C (ALM).
 */
const BIDI_OVERRIDE_RE =
  /[\u202A-\u202E\u2066-\u2069\u061C]/;

/**
 * Control characters except \n (U+000A) and \t (U+0009).
 * Matches U+0000–U+0008, U+000B–U+001F, U+007F–U+009F.
 */
const CONTROL_EXCEPT_NEWLINE_TAB_RE =
  /[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/;

/** All control characters (for name/title fields where even \n/\t is banned). */
const ALL_CONTROL_RE = /[\u0000-\u001F\u007F-\u009F]/;

// ---------------------------------------------------------------------------
// Sanitize transform (NFC + trim — applied at the start of all pipelines)
// ---------------------------------------------------------------------------

function sanitize(s: string): string {
  return s.trim().normalize('NFC');
}

// ---------------------------------------------------------------------------
// Reusable refinement helpers
// ---------------------------------------------------------------------------

function rejectNullBytes(s: string): boolean {
  return !NULL_BYTE_RE.test(s);
}

function rejectZeroWidth(s: string): boolean {
  return !ZERO_WIDTH_RE.test(s);
}

function rejectBidiOverride(s: string): boolean {
  return !BIDI_OVERRIDE_RE.test(s);
}

function rejectAllControls(s: string): boolean {
  return !ALL_CONTROL_RE.test(s);
}

function rejectControlExceptNewlineTab(s: string): boolean {
  return !CONTROL_EXCEPT_NEWLINE_TAB_RE.test(s);
}

// ---------------------------------------------------------------------------
// Primitive schema builders
// ---------------------------------------------------------------------------

/**
 * Short display name. Trimmed, NFC, no control chars, no zero-width, no bidi.
 * Max NAME_MAX characters. At least 1 character after trim.
 */
export const nameSchema = z
  .string()
  .transform(sanitize)
  .pipe(
    z
      .string()
      .min(1, 'string.too_short')
      .max(NAME_MAX, 'string.too_long')
      .refine(rejectNullBytes, 'string.null_byte')
      .refine(rejectAllControls, 'string.control_char')
      .refine(rejectZeroWidth, 'string.zero_width')
      .refine(rejectBidiOverride, 'string.bidi_override')
  )
  .describe(`Display name. Trimmed, NFC, max ${NAME_MAX} chars.`);

/**
 * Title for series or projects. Same rules as name but longer max.
 */
export const titleSchema = z
  .string()
  .transform(sanitize)
  .pipe(
    z
      .string()
      .min(1, 'string.too_short')
      .max(TITLE_MAX, 'string.too_long')
      .refine(rejectNullBytes, 'string.null_byte')
      .refine(rejectAllControls, 'string.control_char')
      .refine(rejectZeroWidth, 'string.zero_width')
      .refine(rejectBidiOverride, 'string.bidi_override')
  )
  .describe(`Title field. Trimmed, NFC, max ${TITLE_MAX} chars.`);

/**
 * Short text field (reason, label, single-line input). No newlines.
 */
export const shortTextSchema = z
  .string()
  .transform(sanitize)
  .pipe(
    z
      .string()
      .min(1, 'string.too_short')
      .max(SHORT_TEXT_MAX, 'string.too_long')
      .refine(rejectNullBytes, 'string.null_byte')
      .refine(rejectAllControls, 'string.control_char')
      .refine(rejectZeroWidth, 'string.zero_width')
  )
  .describe(`Short text. Trimmed, NFC, max ${SHORT_TEXT_MAX} chars.`);

/**
 * Long text field (descriptions, notes). Allows \n and \t but no other
 * control characters. No zero-width or bidi overrides.
 */
export const longTextSchema = z
  .string()
  .transform(sanitize)
  .pipe(
    z
      .string()
      .min(1, 'string.too_short')
      .max(LONG_TEXT_MAX, 'string.too_long')
      .refine(rejectNullBytes, 'string.null_byte')
      .refine(rejectControlExceptNewlineTab, 'string.control_char')
      .refine(rejectZeroWidth, 'string.zero_width')
      .refine(rejectBidiOverride, 'string.bidi_override')
  )
  .describe(
    `Long text. Allows \\n and \\t, no other control chars. Max ${LONG_TEXT_MAX} chars.`
  );

/**
 * Script text — same as long text but with a larger cap.
 */
export const scriptTextSchema = z
  .string()
  .transform(sanitize)
  .pipe(
    z
      .string()
      .min(1, 'string.too_short')
      .max(SCRIPT_MAX_CHARS, 'string.too_long')
      .refine(rejectNullBytes, 'string.null_byte')
      .refine(rejectControlExceptNewlineTab, 'string.control_char')
      .refine(rejectZeroWidth, 'string.zero_width')
      .refine(rejectBidiOverride, 'string.bidi_override')
  )
  .describe(`Script text. Allows \\n and \\t. Max ${SCRIPT_MAX_CHARS} chars.`);

// ---------------------------------------------------------------------------
// Email
// ---------------------------------------------------------------------------

/**
 * Email address. Trimmed, lowercased, NFC, max 254 chars (RFC 5321 limit).
 * Uses Zod's built-in email validation after normalization.
 */
export const emailSchema = z
  .string()
  .transform((s) => s.trim().toLowerCase().normalize('NFC'))
  .pipe(
    z
      .string()
      .email('string.email')
      .max(254, 'string.too_long')
      .refine(rejectNullBytes, 'string.null_byte')
  )
  .describe('Email address. Trimmed, lowercased, NFC, max 254 chars.');

// ---------------------------------------------------------------------------
// URL
// ---------------------------------------------------------------------------

/**
 * HTTPS URL only. Max 2048 characters. Rejects http://, ftp://, data:, etc.
 */
export const urlSchema = z
  .string()
  .trim()
  .max(2_048, 'string.too_long')
  .url('string.url')
  .refine((s) => s.startsWith('https://'), 'string.url_https_only')
  .refine(rejectNullBytes, 'string.null_byte')
  .describe('HTTPS URL only. Max 2048 chars.');

// ---------------------------------------------------------------------------
// Slug
// ---------------------------------------------------------------------------

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * URL-safe slug: lowercase letters, digits, and hyphens only.
 * No leading/trailing hyphens, no consecutive hyphens.
 */
export const slugSchema = z
  .string()
  .transform((s) => s.trim().toLowerCase())
  .pipe(
    z
      .string()
      .min(1, 'string.too_short')
      .max(SLUG_MAX, 'string.too_long')
      .regex(SLUG_RE, 'string.slug_invalid')
  )
  .describe('URL-safe slug: [a-z0-9-], no leading/trailing hyphens.');

// ---------------------------------------------------------------------------
// Locale (BCP-47 subset)
// ---------------------------------------------------------------------------

/** Accepts a BCP-47 language tag in the form ll, ll-RR, or ll-Ssss-RR. */
const LOCALE_RE = /^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-[A-Z]{2})?$/;

export const localeSchema = z
  .string()
  .trim()
  .regex(LOCALE_RE, 'string.locale_invalid')
  .describe('BCP-47 locale tag subset: ll, ll-RR, or ll-Ssss-RR.');

// ---------------------------------------------------------------------------
// Hex colour
// ---------------------------------------------------------------------------

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

export const hexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_RE, 'string.hex_color_invalid')
  .describe('6-digit hex colour string (#RRGGBB).');

// ---------------------------------------------------------------------------
// Semver
// ---------------------------------------------------------------------------

/** Very permissive semver: major.minor.patch with optional prerelease. */
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.]+)?(?:\+[a-zA-Z0-9.]+)?$/;

export const semverSchema = z
  .string()
  .trim()
  .regex(SEMVER_RE, 'string.semver_invalid')
  .describe('Semantic version string (major.minor.patch[-prerelease][+build]).');

// ---------------------------------------------------------------------------
// SHA-256 hex digest
// ---------------------------------------------------------------------------

const SHA256_RE = /^[0-9a-f]{64}$/;

export const sha256Schema = z
  .string()
  .regex(SHA256_RE, 'string.sha256_invalid')
  .describe('SHA-256 hex digest (64 lowercase hex chars).');

// ---------------------------------------------------------------------------
// Trace ID
// ---------------------------------------------------------------------------

const TRACE_ID_RE = /^[0-9a-f]{32}$/;

export const traceIdSchema = z
  .string()
  .regex(TRACE_ID_RE, 'string.trace_id_invalid')
  .describe('32-character lowercase hex trace ID.');

// ---------------------------------------------------------------------------
// Storage key (server-generated, never user-supplied directly in this package)
// ---------------------------------------------------------------------------

/**
 * Storage object key. Relative path only: no leading slash, no "..", no "//".
 * Format: {workspaceId}/{type}/{assetId}.{ext}
 */
const STORAGE_KEY_RE = /^[A-Za-z0-9_./-]{1,512}$/;

export const storageKeySchema = z
  .string()
  .min(1, 'string.too_short')
  .max(512, 'string.too_long')
  .regex(STORAGE_KEY_RE, 'string.storage_key_invalid')
  .refine((s) => !s.startsWith('/'), 'string.storage_key_absolute')
  .refine((s) => !s.includes('..'), 'string.storage_key_traversal')
  .refine((s) => !s.includes('//'), 'string.storage_key_double_slash')
  .describe(
    'Server-generated storage key: relative path, no "..", no leading slash, max 512 chars.'
  );

// ---------------------------------------------------------------------------
// Voice ID (provider-issued opaque string)
// ---------------------------------------------------------------------------

export const voiceIdSchema = z
  .string()
  .trim()
  .min(1, 'string.too_short')
  .max(128, 'string.too_long')
  .refine(rejectNullBytes, 'string.null_byte')
  .describe('Provider-issued voice ID, max 128 chars.');


// ---------------------------------------------------------------------------
// Request correlation ID
// ---------------------------------------------------------------------------

/** Opaque request correlation identifier; accepts UUIDs and safe trace tokens. */
export const requestIdSchema = z
  .string()
  .trim()
  .min(1, "string.too_short")
  .max(128, "string.too_long")
  .regex(/^[A-Za-z0-9._:-]+$/, "string.request_id_invalid")
  .describe("Opaque request correlation ID, max 128 safe ASCII characters.");
