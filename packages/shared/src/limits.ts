/**
 * @sameface/shared — limits.ts
 *
 * Every numeric limit as a named, commented constant.
 * "CONFIRM WITH FOUNDER" annotations mark placeholders that need ratification
 * before launch. Use `grep -r "CONFIRM WITH FOUNDER"` to list all of them.
 *
 * Rules:
 *  - No imports from outside this file (avoid circular deps).
 *  - No runtime side effects.
 *  - All values are integers or plain numbers — no floats, no math at import time.
 */

// ---------------------------------------------------------------------------
// Text / Content limits
// ---------------------------------------------------------------------------

/** Maximum characters in a project episode script. CONFIRM WITH FOUNDER */
export const SCRIPT_MAX_CHARS = 20_000;

/** Maximum number of scenes per project. CONFIRM WITH FOUNDER */
export const SCENES_MAX = 60;

/** Maximum characters in a scene's narration/dialogue text. CONFIRM WITH FOUNDER */
export const SCENE_TEXT_MAX = 1_000;

/** Minimum duration of a single scene in seconds. CONFIRM WITH FOUNDER */
export const SCENE_DURATION_SEC_MIN = 2;

/** Maximum duration of a single scene in seconds. CONFIRM WITH FOUNDER */
export const SCENE_DURATION_SEC_MAX = 30;

/** Maximum total episode duration in seconds. CONFIRM WITH FOUNDER */
export const EPISODE_DURATION_SEC_MAX = 600;

/** Maximum characters in a character description. CONFIRM WITH FOUNDER */
export const CHARACTER_DESC_MAX = 2_000;

/** Maximum characters in any displayName / character name field. */
export const NAME_MAX = 80;

/** Maximum characters in any title field (series, project). */
export const TITLE_MAX = 120;

/** Maximum characters in a slug. */
export const SLUG_MAX = 80;

/** Maximum characters for a short-text field (e.g. reason, label). */
export const SHORT_TEXT_MAX = 500;

/** Maximum characters for a long-text field (e.g. script excerpt, description). */
export const LONG_TEXT_MAX = 10_000;

// ---------------------------------------------------------------------------
// Asset / Reference limits
// ---------------------------------------------------------------------------

/** Maximum reference images per character profile version. CONFIRM WITH FOUNDER */
export const REFERENCE_ASSETS_MAX = 8;

/** Maximum characters per episode (project). CONFIRM WITH FOUNDER */
export const EPISODE_CHARACTERS_MAX = 6;

/** Maximum characters in a workspace (across all projects). CONFIRM WITH FOUNDER */
export const WORKSPACE_CHARACTERS_MAX = 100;

/** Maximum series in a workspace. CONFIRM WITH FOUNDER */
export const WORKSPACE_SERIES_MAX = 50;

/** Maximum projects (episodes) in a workspace. CONFIRM WITH FOUNDER */
export const WORKSPACE_PROJECTS_MAX = 500;

// ---------------------------------------------------------------------------
// Job / Pipeline limits
// ---------------------------------------------------------------------------

/** Maximum pipeline steps in a single job. */
export const JOB_STEPS_MAX = 10;

/** Minimum adjust reason length (admin ledger adjustments). */
export const ADJUST_REASON_MIN = 10;

// ---------------------------------------------------------------------------
// File sizes (bytes) by asset type
// CONFIRM WITH FOUNDER — all values below are initial estimates.
// ---------------------------------------------------------------------------

export const FILE_MAX_BYTES: Readonly<Record<string, number>> = {
  reference_image: 10 * 1_024 * 1_024, //  10 MB — CONFIRM WITH FOUNDER
  keyframe: 5 * 1_024 * 1_024, //           5 MB — CONFIRM WITH FOUNDER
  clip: 100 * 1_024 * 1_024, //            100 MB — CONFIRM WITH FOUNDER
  voice: 50 * 1_024 * 1_024, //             50 MB — CONFIRM WITH FOUNDER
  caption: 1 * 1_024 * 1_024, //             1 MB — CONFIRM WITH FOUNDER
  video: 500 * 1_024 * 1_024, //           500 MB — CONFIRM WITH FOUNDER
  thumbnail: 2 * 1_024 * 1_024, //           2 MB — CONFIRM WITH FOUNDER
  export: 1_024 * 1_024 * 1_024, //          1 GB — CONFIRM WITH FOUNDER
} as const;

/** Allowed MIME types per asset type. */
export const ASSET_MIME_ALLOWLIST: Readonly<Record<string, readonly string[]>> =
  {
    reference_image: ['image/jpeg', 'image/png', 'image/webp'],
    keyframe: ['image/jpeg', 'image/png', 'image/webp'],
    clip: ['video/mp4', 'video/webm'],
    voice: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
    caption: ['text/vtt', 'application/x-subrip'],
    video: ['video/mp4', 'video/webm'],
    thumbnail: ['image/jpeg', 'image/png', 'image/webp'],
    export: ['video/mp4', 'application/zip'],
  } as const;

// ---------------------------------------------------------------------------
// Credit / Billing limits
// ---------------------------------------------------------------------------

/** Maximum credit balance for any workspace (guard against integer overflow). */
export const CREDITS_BALANCE_MAX = 10_000_000;

/** Maximum credit reservation for any single job. CONFIRM WITH FOUNDER */
export const JOB_CREDIT_RESERVE_MAX = 50_000;

/**
 * Initial trial credit grant for new accounts.
 * CONFIRM WITH FOUNDER: currently set to 100 credits for free tier trial.
 */
export const TRIAL_CREDITS = 100; // CONFIRM WITH FOUNDER

/** Monthly credits granted by plan.  CONFIRM WITH FOUNDER */
export const MONTHLY_CREDITS_BY_PLAN: Readonly<Record<string, number>> = {
  free: 50, //          CONFIRM WITH FOUNDER
  creator: 500, //      CONFIRM WITH FOUNDER
  pro: 2_000, //        CONFIRM WITH FOUNDER
  studio: 10_000, //    CONFIRM WITH FOUNDER
} as const;

/** Maximum concurrent render jobs per workspace, by plan. CONFIRM WITH FOUNDER */
export const CONCURRENT_JOBS_BY_PLAN: Readonly<Record<string, number>> = {
  free: 1, //      CONFIRM WITH FOUNDER
  creator: 2, //   CONFIRM WITH FOUNDER
  pro: 5, //       CONFIRM WITH FOUNDER
  studio: 10, //   CONFIRM WITH FOUNDER
} as const;

/** Maximum render resolution (height px) by plan. CONFIRM WITH FOUNDER */
export const MAX_RESOLUTION_BY_PLAN: Readonly<Record<string, number>> = {
  free: 480, //      CONFIRM WITH FOUNDER
  creator: 720, //   CONFIRM WITH FOUNDER
  pro: 1080, //      CONFIRM WITH FOUNDER
  studio: 2160, //   CONFIRM WITH FOUNDER
} as const;

// ---------------------------------------------------------------------------
// Pagination / API limits
// ---------------------------------------------------------------------------

/** Minimum page size for paginated APIs. */
export const PAGE_SIZE_MIN = 1;

/** Maximum page size for paginated APIs. */
export const PAGE_SIZE_MAX = 100;

/** Default page size. */
export const PAGE_SIZE_DEFAULT = 20;

/** Maximum length of an opaque pagination cursor. */
export const CURSOR_MAX = 512;

// ---------------------------------------------------------------------------
// Misc
// ---------------------------------------------------------------------------

/** Maximum byte size of an audit log before/after diff (canonical JSON). */
export const AUDIT_DIFF_MAX_BYTES = 8_192;

/** Maximum length of an idempotency key (client-supplied UUID or server key). */
export const IDEMPOTENCY_KEY_MAX = 128;

/** Maximum length of a traceId (32-char hex). */
export const TRACE_ID_LENGTH = 32;

/** Maximum keys in any user flags record. */
export const FLAGS_MAX_KEYS = 50;

/** Maximum keys in any generic bounded record. */
export const RECORD_MAX_KEYS = 100;

/** Maximum key length in a record. */
export const RECORD_KEY_MAX = 128;

/** Maximum entries in a voice settings object. */
export const VOICE_SPEED_MIN = 50;

/** Maximum voice speed (percent). */
export const VOICE_SPEED_MAX = 150;

/** Maximum length of an orderKey (fractional index string). */
export const ORDER_KEY_MAX = 64;

/** Maximum length of a negative-constraint string per scene. */
export const NEGATIVE_CONSTRAINT_MAX = 200;

/** Maximum negative constraints per profile version. */
export const NEGATIVE_CONSTRAINTS_MAX = 10;

/** Maximum colors in a character structured description. */
export const PROFILE_COLORS_MAX = 8;

/** Minimum supported schemaVersion (older docs must be migrated). */
export const SCHEMA_VERSION_MIN = 1;

/** Current schema version for new documents. */
export const SCHEMA_VERSION_CURRENT = 1;

/** Maximum characters for the structured face/body/outfit description fields. */
export const STRUCTURED_DESC_FIELD_MAX = 500;

// ---------------------------------------------------------------------------
// Pricing config (placeholder — CONFIRM WITH FOUNDER before launch)
// ---------------------------------------------------------------------------

/** Credits consumed per generated keyframe image. CONFIRM WITH FOUNDER */
export const PRICING_CREDITS_PER_KEYFRAME = 2;

/** Credits consumed per rendered clip (per scene). CONFIRM WITH FOUNDER */
export const PRICING_CREDITS_PER_CLIP = 5;

/** Credits consumed per voice minute. CONFIRM WITH FOUNDER */
export const PRICING_CREDITS_PER_VOICE_MINUTE = 1;

/** Credits consumed per final composed video minute. CONFIRM WITH FOUNDER */
export const PRICING_CREDITS_PER_VIDEO_MINUTE = 3;

/** Multiplier applied for 1080p renders. CONFIRM WITH FOUNDER */
export const PRICING_MULTIPLIER_1080P = 1.5;

/** Multiplier applied for 4K renders. CONFIRM WITH FOUNDER */
export const PRICING_MULTIPLIER_4K = 3.0;

/** Multiplier applied for toy_3d and watercolor styles (more expensive). CONFIRM WITH FOUNDER */
export const PRICING_MULTIPLIER_PREMIUM_STYLE = 1.3;

/** Quote validity window in seconds (after which a quote must be refreshed). CONFIRM WITH FOUNDER */
export const QUOTE_TTL_SECONDS = 300;
