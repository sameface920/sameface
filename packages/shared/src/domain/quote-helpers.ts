/**
 * Quote helpers.
 *
 * estimateCredits(project, pricing) — pure, integer output with breakdown.
 * isQuoteValid(quote, project, nowMs) — checks expiry and project version match.
 *
 * Pricing config is a plain object (injected, not imported from env).
 * All numbers are INTEGERS. Multipliers are integer basis points (100 = 1.0×).
 *
 * CONFIRM WITH FOUNDER: all default pricing values below.
 */
import { z } from 'zod';
import { QuoteIdSchema, ProjectIdSchema } from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import {
  PRICING_CREDITS_PER_KEYFRAME,
  PRICING_CREDITS_PER_CLIP,
  PRICING_CREDITS_PER_VOICE_MINUTE,
  PRICING_CREDITS_PER_VIDEO_MINUTE,
  PRICING_MULTIPLIER_1080P,
  PRICING_MULTIPLIER_4K,
  PRICING_MULTIPLIER_PREMIUM_STYLE,
  QUOTE_TTL_SECONDS,
} from '../limits.js';

// ---------------------------------------------------------------------------
// Pricing config schema
// ---------------------------------------------------------------------------

export const PricingConfigSchema = z
  .object({
    creditsPerKeyframe: z.number().int().positive().describe('Credits per keyframe image. CONFIRM WITH FOUNDER.'),
    creditsPerClip: z.number().int().positive().describe('Credits per scene clip. CONFIRM WITH FOUNDER.'),
    creditsPerVoiceMinute: z.number().int().positive().describe('Credits per TTS voice minute. CONFIRM WITH FOUNDER.'),
    creditsPerVideoMinute: z.number().int().positive().describe('Credits per final video minute. CONFIRM WITH FOUNDER.'),
    /** Resolution multipliers stored as integer basis points (100 = 1.0×, 150 = 1.5×). */
    multiplier1080pBps: z.number().int().positive().describe('1080p multiplier in basis points (100=1.0). CONFIRM WITH FOUNDER.'),
    multiplier4kBps: z.number().int().positive().describe('4K multiplier in basis points (100=1.0). CONFIRM WITH FOUNDER.'),
    multiplierPremiumStyleBps: z.number().int().positive().describe('Premium style multiplier in basis points. CONFIRM WITH FOUNDER.'),
    quoteTtlSeconds: z.number().int().positive().describe('Quote validity window in seconds.'),
    pricingVersion: z.string().max(20).describe('Semver-ish pricing version for cache busting.'),
  })
  .describe('Pricing configuration. All values are integers (basis points for multipliers).');

export type PricingConfig = z.infer<typeof PricingConfigSchema>;

/** Default pricing config. CONFIRM WITH FOUNDER — all values are placeholders. */
export const DEFAULT_PRICING_CONFIG: PricingConfig = {
  creditsPerKeyframe: PRICING_CREDITS_PER_KEYFRAME,         // CONFIRM WITH FOUNDER
  creditsPerClip: PRICING_CREDITS_PER_CLIP,                 // CONFIRM WITH FOUNDER
  creditsPerVoiceMinute: PRICING_CREDITS_PER_VOICE_MINUTE,  // CONFIRM WITH FOUNDER
  creditsPerVideoMinute: PRICING_CREDITS_PER_VIDEO_MINUTE,  // CONFIRM WITH FOUNDER
  multiplier1080pBps: Math.round(PRICING_MULTIPLIER_1080P * 100),   // 150 bps = 1.5× — CONFIRM WITH FOUNDER
  multiplier4kBps: Math.round(PRICING_MULTIPLIER_4K * 100),          // 300 bps = 3.0× — CONFIRM WITH FOUNDER
  multiplierPremiumStyleBps: Math.round(PRICING_MULTIPLIER_PREMIUM_STYLE * 100), // 130 bps = 1.3× — CONFIRM WITH FOUNDER
  quoteTtlSeconds: QUOTE_TTL_SECONDS,                        // CONFIRM WITH FOUNDER
  pricingVersion: '0.1.0',
} as const;

// ---------------------------------------------------------------------------
// Credit estimate inputs
// ---------------------------------------------------------------------------

export interface ProjectEstimateInput {
  sceneCount: number;
  /** Scene durations in integer seconds. */
  sceneDurations: ReadonlyArray<number>;
  /** e.g. 1080 (height px). Used to pick multiplier. */
  resolution: number;
  /** e.g. "toy_3d", "watercolor" */
  styleId: string;
  /** Whether to include voice (TTS). */
  includeVoice: boolean;
}

// ---------------------------------------------------------------------------
// Credit estimate output
// ---------------------------------------------------------------------------

export interface CreditEstimateBreakdown {
  keyframes: number;
  clips: number;
  voice: number;
  compose: number;
  resolutionMultiplier: number; // basis points
  styleMultiplier: number;      // basis points
  subtotalBeforeMultipliers: number;
  total: number; // Integer, rounded up
}

export interface CreditEstimate {
  total: number;
  breakdown: CreditEstimateBreakdown;
}

// ---------------------------------------------------------------------------
// Premium styles (basis-point multiplier applies)
// ---------------------------------------------------------------------------

const PREMIUM_STYLES = new Set(['toy_3d', 'watercolor']);

// ---------------------------------------------------------------------------
// estimateCredits — pure, integer output
// ---------------------------------------------------------------------------

/**
 * Estimates the credit cost for a project.
 *
 * All intermediate values are floated only for the multiplier arithmetic,
 * then Math.ceil() to the nearest integer at the end. The returned total
 * is always a non-negative integer.
 */
export function estimateCredits(
  project: ProjectEstimateInput,
  pricing: PricingConfig = DEFAULT_PRICING_CONFIG
): CreditEstimate {
  const keyframes = project.sceneCount * pricing.creditsPerKeyframe;
  const clips = project.sceneCount * pricing.creditsPerClip;

  const totalVoiceSec = project.sceneDurations.reduce((s, d) => s + d, 0);
  const voice = project.includeVoice
    ? Math.ceil((totalVoiceSec / 60) * pricing.creditsPerVoiceMinute)
    : 0;

  const totalVideoSec = project.sceneDurations.reduce((s, d) => s + d, 0);
  const compose = Math.ceil((totalVideoSec / 60) * pricing.creditsPerVideoMinute);

  const subtotalBeforeMultipliers = keyframes + clips + voice + compose;

  // Pick resolution multiplier
  let resolutionMultiplier = 100; // 1.0×
  if (project.resolution >= 2160) {
    resolutionMultiplier = pricing.multiplier4kBps;
  } else if (project.resolution >= 1080) {
    resolutionMultiplier = pricing.multiplier1080pBps;
  }

  // Pick style multiplier
  const styleMultiplier = PREMIUM_STYLES.has(project.styleId)
    ? pricing.multiplierPremiumStyleBps
    : 100;

  // Apply multipliers (basis points: divide by 10000)
  const total = Math.ceil(
    (subtotalBeforeMultipliers * resolutionMultiplier * styleMultiplier) / 10_000
  );

  return {
    total: Math.max(0, total),
    breakdown: {
      keyframes,
      clips,
      voice,
      compose,
      resolutionMultiplier,
      styleMultiplier,
      subtotalBeforeMultipliers,
      total: Math.max(0, total),
    },
  };
}

// ---------------------------------------------------------------------------
// Quote schema
// ---------------------------------------------------------------------------

export const QuoteSchema = z
  .object({
    id: QuoteIdSchema,
    projectId: ProjectIdSchema,
    projectVersion: z.number().int().positive(),
    total: z.number().int().min(0).describe('Total credits (integer).'),
    breakdown: z
      .object({
        keyframes: z.number().int().min(0),
        clips: z.number().int().min(0),
        voice: z.number().int().min(0),
        compose: z.number().int().min(0),
        resolutionMultiplier: z.number().int().positive(),
        styleMultiplier: z.number().int().positive(),
        subtotalBeforeMultipliers: z.number().int().min(0),
      })
      .describe('Credit breakdown.'),
    expiresAt: TimestampSchema.describe('Quote expiry time.'),
    pricingVersion: z.string().max(20).describe('Pricing config version used.'),
  })
  .describe('Credit quote for a project render.');

export type Quote = z.infer<typeof QuoteSchema>;

// ---------------------------------------------------------------------------
// isQuoteValid — pure
// ---------------------------------------------------------------------------

/**
 * Returns true if the quote is still valid for the given project version and time.
 *
 * @param quote The quote to check.
 * @param projectVersion The current project version (must match quote.projectVersion).
 * @param nowMs Current time in milliseconds (passed in — no Date.now() inside).
 */
export function isQuoteValid(
  quote: Quote,
  projectVersion: number,
  nowMs: number
): boolean {
  if (quote.projectVersion !== projectVersion) return false;
  const expiresMs = quote.expiresAt.getTime();
  return nowMs < expiresMs;
}
