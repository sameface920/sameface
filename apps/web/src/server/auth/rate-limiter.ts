/**
 * In-process token-bucket rate limiter.
 *
 * Production note: replace with an Upstash Redis rate limiter
 * (`@upstash/ratelimit`) when running multiple Vercel instances,
 * since in-process state is not shared across serverless function
 * invocations on different machines.
 *
 * Usage:
 *   if (!ipRateLimiter.allow(clientIp)) { return 429 }
 */

interface Bucket {
  tokens: number;
  lastRefill: number;
}

export class TokenBucketLimiter {
  private readonly buckets = new Map<string, Bucket>();
  private readonly maxTokens: number;
  private readonly refillRate: number; // tokens per ms
  private readonly windowMs: number;

  constructor(opts: {
    /** Maximum burst size */
    maxTokens: number;
    /** How many tokens to refill over windowMs */
    refillTokens: number;
    /** Window duration in milliseconds */
    windowMs: number;
  }) {
    this.maxTokens = opts.maxTokens;
    this.windowMs = opts.windowMs;
    this.refillRate = opts.refillTokens / opts.windowMs;
  }

  allow(key: string): boolean {
    const now = Date.now();
    let bucket = this.buckets.get(key);

    if (!bucket) {
      bucket = { tokens: this.maxTokens, lastRefill: now };
      this.buckets.set(key, bucket);
    }

    // Refill tokens based on elapsed time
    const elapsed = now - bucket.lastRefill;
    bucket.tokens = Math.min(
      this.maxTokens,
      bucket.tokens + elapsed * this.refillRate
    );
    bucket.lastRefill = now;

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return true;
    }

    return false;
  }

  /** Prune stale buckets older than 2× the window to prevent memory leaks. */
  prune(): void {
    const cutoff = Date.now() - this.windowMs * 2;
    for (const [key, bucket] of this.buckets) {
      if (bucket.lastRefill < cutoff) this.buckets.delete(key);
    }
  }
}

/**
 * 10 requests per minute per IP for the session endpoint.
 * Burst up to 10, refills at 10/60 000 ms ≈ 1 token per 6 s.
 */
export const ipRateLimiter = new TokenBucketLimiter({
  maxTokens: 10,
  refillTokens: 10,
  windowMs: 60_000,
});

// Prune every 5 minutes to prevent unbounded memory growth.
if (typeof setInterval !== "undefined") {
  setInterval(() => ipRateLimiter.prune(), 5 * 60 * 1000);
}
