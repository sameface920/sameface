/**
 * Money and credit primitives.
 *
 * Invariants:
 *   - Credits are INTEGERS only. Floats, NaN, Infinity are always rejected.
 *   - credits: non-negative integer (balance, reserved, monthly allowance)
 *   - creditDelta: signed integer (the signed change — can be negative)
 *   - costMicros: non-negative integer, provider cost in micro-USD
 *   - percent: 0–100 integer
 *   - No floating-point money anywhere in this package.
 */
import { z } from 'zod';
import { CREDITS_BALANCE_MAX, JOB_CREDIT_RESERVE_MAX } from '../limits.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isSafeInt(n: number): boolean {
  return Number.isSafeInteger(n);
}

function isFiniteNum(n: number): boolean {
  return Number.isFinite(n);
}

const intRefinement = z
  .number()
  .refine(isFiniteNum, 'number.not_finite')
  .refine(isSafeInt, 'number.not_int');

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

/**
 * Non-negative integer representing a credit count.
 * Valid: 0 to CREDITS_BALANCE_MAX.
 */
export const creditsSchema = z
  .number()
  .refine(isFiniteNum, 'number.not_finite')
  .refine(Number.isInteger.bind(Number), 'number.not_int')
  .min(0, 'number.negative')
  .max(CREDITS_BALANCE_MAX, 'number.too_large')
  .describe(
    `Non-negative integer credit count. Range: 0–${CREDITS_BALANCE_MAX}.`
  );

/**
 * Signed integer representing a credit delta (positive = credit, negative = debit).
 * Valid: -CREDITS_BALANCE_MAX to CREDITS_BALANCE_MAX.
 */
export const creditDeltaSchema = z
  .number()
  .refine(isFiniteNum, 'number.not_finite')
  .refine(Number.isInteger.bind(Number), 'number.not_int')
  .min(-CREDITS_BALANCE_MAX, 'number.too_small')
  .max(CREDITS_BALANCE_MAX, 'number.too_large')
  .describe('Signed integer credit delta.');

/**
 * Non-negative integer: amount of credits to reserve or commit for a job.
 */
export const jobCreditsSchema = z
  .number()
  .refine(isFiniteNum, 'number.not_finite')
  .refine(Number.isInteger.bind(Number), 'number.not_int')
  .min(0, 'number.negative')
  .max(JOB_CREDIT_RESERVE_MAX, 'number.too_large')
  .describe(
    `Non-negative integer credit amount for a job. Max ${JOB_CREDIT_RESERVE_MAX}.`
  );

/**
 * Non-negative integer: provider cost in micro-USD (1 USD = 1,000,000 micro-USD).
 * This keeps costs as integers to avoid floating-point arithmetic.
 */
export const costMicrosSchema = z
  .number()
  .refine(isFiniteNum, 'number.not_finite')
  .refine(Number.isInteger.bind(Number), 'number.not_int')
  .min(0, 'number.negative')
  .max(1_000_000_000_000, 'number.too_large') // 1M USD cap — CONFIRM WITH FOUNDER
  .describe('Provider cost in micro-USD (integer). 1 USD = 1,000,000 costMicros.');

/**
 * Integer percentage 0–100.
 */
export const percentSchema = z
  .number()
  .refine(isFiniteNum, 'number.not_finite')
  .refine(Number.isInteger.bind(Number), 'number.not_int')
  .min(0, 'number.too_small')
  .max(100, 'number.too_large')
  .describe('Integer percentage, 0–100 inclusive.');

/**
 * Job progress: same as percent but semantically a progress indicator.
 */
export const progressSchema = percentSchema.describe(
  'Job progress indicator, 0–100 integer.'
);

/**
 * Voice speed percentage: 50–150 (50% = half speed, 150% = 1.5× speed).
 */
export const voiceSpeedSchema = z
  .number()
  .refine(isFiniteNum, 'number.not_finite')
  .refine(Number.isInteger.bind(Number), 'number.not_int')
  .min(50, 'number.too_small')
  .max(150, 'number.too_large')
  .describe('Voice speed as integer percent, 50–150.');

/**
 * Integer count of scene duration in seconds.
 * Bounds come from limits.ts (injected as refinements so they stay in sync).
 */
export function sceneDurationSchema(minSec: number, maxSec: number) {
  return z
    .number()
    .refine(isFiniteNum, 'number.not_finite')
    .refine(Number.isInteger.bind(Number), 'number.not_int')
    .min(minSec, 'number.too_small')
    .max(maxSec, 'number.too_large')
    .describe(`Scene duration in integer seconds (${minSec}–${maxSec}).`);
}

/**
 * Consistency threshold: 0–100 int (maps to 0.0–1.0 when sent to provider).
 * Stored as integer to avoid floating-point drift.
 */
export const consistencyThresholdSchema = z
  .number()
  .refine(isFiniteNum, 'number.not_finite')
  .refine(Number.isInteger.bind(Number), 'number.not_int')
  .min(0, 'number.too_small')
  .max(100, 'number.too_large')
  .describe('Character consistency threshold as integer 0–100 (100 = strictest).');

// Re-export the int refinement chain for use in other schemas
export { intRefinement };
