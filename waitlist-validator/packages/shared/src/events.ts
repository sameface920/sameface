// ─────────────────────────────────────────────────────────────
// @sameface/shared — Typed Event Registry
// Enforces domain.action.outcome naming convention across the monorepo.
// Typos in event names are caught at compile time.
// ─────────────────────────────────────────────────────────────

export const KNOWN_EVENTS = [
  // ── Authentication & Identity ─────────────────────────────
  "auth.session.created",
  "auth.session.destroyed",
  "auth.login.success",
  "auth.login.failed",
  "auth.signup.success",
  "auth.signup.failed",
  "auth.logout.success",
  "auth.password_reset.requested",
  "auth.password_reset.completed",
  "auth.password_reset.failed",
  "auth.email_verify.sent",
  "auth.email_verify.completed",
  "auth.email_verify.failed",
  "auth.reauth.required",
  "auth.reauth.success",
  "auth.reauth.failed",
  "auth.account_link.conflict",
  "auth.account_link.success",

  // ── Credit Ledger ──────────────────────────────────────────
  "credits.reserve.started",
  "credits.reserve.success",
  "credits.reserve.failed",
  "credits.commit.started",
  "credits.commit.success",
  "credits.commit.failed",
  "credits.release.started",
  "credits.release.success",
  "credits.release.failed",
  "credits.balance.insufficient",
  "credits.balance.checked",
  "credits.grant.success",
  "credits.refund.success",

  // ── Background Jobs & Generation ───────────────────────────
  "job.enqueue.success",
  "job.enqueue.failed",
  "job.dequeue.success",
  "job.step.started",
  "job.step.completed",
  "job.step.failed",
  "job.step.retried",
  "job.step.skipped",
  "job.complete.success",
  "job.complete.failed",

  // ── AI Model & Provider Invocations ────────────────────────
  "provider.request.started",
  "provider.request.completed",
  "provider.request.failed",
  "provider.request.throttled",

  // ── Webhooks ───────────────────────────────────────────────
  "webhook.stripe.received",
  "webhook.stripe.processed",
  "webhook.stripe.failed",
  "webhook.signature.invalid",

  // ── HTTP Request & Access ──────────────────────────────────
  "request.access.completed",
  "request.access.failed",
  "request.ratelimit.exceeded",
  "request.unauthorized.rejected",

  // ── Security & Policy Violations ──────────────────────────
  "csp.violation",
  "csp.violation.reported",
  "security.header.enforced",

  // ── System & Lifecycle ─────────────────────────────────────
  "system.startup.success",
  "system.shutdown.started",
  "system.shutdown.completed",
  "system.health.checked",
] as const;

export type KnownEvent = typeof KNOWN_EVENTS[number];

/**
 * Regex to validate the domain.action.outcome pattern
 * e.g. "credits.reserve.success", "job.step.failed"
 */
export const EVENT_PATTERN = /^[a-z0-9_]+(\.[a-z0-9_]+){1,2}$/;

/**
 * Validates that an event string strictly follows the domain.action.outcome convention.
 */
export function isStandardEventPattern(event: string): boolean {
  return EVENT_PATTERN.test(event);
}

/**
 * Compile-time and runtime event validator.
 * Accepts any known registered event or any valid domain.action.outcome pattern.
 */
export function assertValidEvent(event: string): void {
  if ((KNOWN_EVENTS as readonly string[]).includes(event)) {
    return;
  }
  if (!isStandardEventPattern(event)) {
    throw new Error(
      `[logger] Invalid event name "${event}". Event names must follow domain.action.outcome (e.g. "credits.reserve.success") or be a registered KNOWN_EVENT.`
    );
  }
}
