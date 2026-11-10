/**
 * Unit tests for rate-limiter.ts
 *
 * Covers:
 *  - Allows up to maxTokens requests in a burst
 *  - Rejects the (maxTokens+1)th request immediately
 *  - Different keys are independent
 *  - Tokens refill over time (mocked with vi.setSystemTime)
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// server-only stub
vi.mock("server-only", () => ({}));

import { TokenBucketLimiter, ipRateLimiter } from "@/server/auth/rate-limiter";

describe("TokenBucketLimiter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("allows exactly maxTokens requests in a burst", () => {
    const limiter = new TokenBucketLimiter({ maxTokens: 5, refillTokens: 5, windowMs: 60_000 });
    const results = Array.from({ length: 5 }, () => limiter.allow("ip1"));
    expect(results.every(Boolean)).toBe(true);
  });

  it("rejects the (maxTokens+1)th request", () => {
    const limiter = new TokenBucketLimiter({ maxTokens: 5, refillTokens: 5, windowMs: 60_000 });
    for (let i = 0; i < 5; i++) limiter.allow("ip1");
    expect(limiter.allow("ip1")).toBe(false);
  });

  it("different keys are independent buckets", () => {
    const limiter = new TokenBucketLimiter({ maxTokens: 2, refillTokens: 2, windowMs: 60_000 });
    limiter.allow("ip1");
    limiter.allow("ip1");
    // ip1 is exhausted, ip2 should still work
    expect(limiter.allow("ip1")).toBe(false);
    expect(limiter.allow("ip2")).toBe(true);
  });

  it("refills tokens over time", () => {
    const limiter = new TokenBucketLimiter({ maxTokens: 2, refillTokens: 2, windowMs: 60_000 });
    // Exhaust the bucket
    limiter.allow("ip1");
    limiter.allow("ip1");
    expect(limiter.allow("ip1")).toBe(false);

    // Advance time by half the window → ~1 token refilled
    vi.advanceTimersByTime(30_000);
    expect(limiter.allow("ip1")).toBe(true);
  });

  it("never exceeds maxTokens during refill", () => {
    const limiter = new TokenBucketLimiter({ maxTokens: 3, refillTokens: 3, windowMs: 60_000 });
    // Don't use any tokens, advance far past window
    vi.advanceTimersByTime(120_000);
    // Should still have only maxTokens
    const results = Array.from({ length: 4 }, () => limiter.allow("ip1"));
    expect(results.filter(Boolean).length).toBe(3);
  });

  it("prune removes stale buckets", () => {
    const limiter = new TokenBucketLimiter({ maxTokens: 2, refillTokens: 2, windowMs: 60_000 });
    limiter.allow("ip1");
    // Advance past 2× window
    vi.advanceTimersByTime(130_000);
    limiter.prune();
    // After pruning, ip1's bucket is gone → next call gets full burst again
    expect(limiter.allow("ip1")).toBe(true);
    expect(limiter.allow("ip1")).toBe(true);
  });

  it("exports an ipRateLimiter singleton with valid configuration", () => {
    expect(ipRateLimiter).toBeInstanceOf(TokenBucketLimiter);
    expect(ipRateLimiter.allow("test-ip")).toBe(true);
  });
});
