import type { ApiProblemDetails, SpecificErrorViewState } from "./types";

/**
 * Maps an incoming API error or Problem Details payload into a canonical Sameface error state.
 */
export function mapApiErrorToSpecificState(error: unknown): SpecificErrorViewState | null {
  if (!error) return null;

  // Check browser offline condition first
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return "offline";
  }

  const errObj = error as any;
  const status: number | undefined = errObj?.status || errObj?.response?.status;
  const rawCode: string = (
    errObj?.code ||
    errObj?.response?.data?.code ||
    errObj?.type ||
    errObj?.message ||
    ""
  ).toLowerCase();

  // 1. Network / Offline
  if (
    rawCode.includes("network") ||
    rawCode.includes("offline") ||
    rawCode.includes("econnrefused") ||
    rawCode.includes("fetch failed")
  ) {
    return "offline";
  }

  // 2. Insufficient Credits
  if (
    status === 402 ||
    rawCode.includes("insufficient_credits") ||
    rawCode.includes("credit_limit") ||
    rawCode.includes("payment_required")
  ) {
    return "insufficient-credits";
  }

  // 3. Forbidden / Unauthorized
  if (
    status === 403 ||
    status === 401 ||
    rawCode.includes("forbidden") ||
    rawCode.includes("unauthorized") ||
    rawCode.includes("permission_denied")
  ) {
    return "forbidden";
  }

  // 4. Not Found
  if (status === 404 || rawCode.includes("not_found") || rawCode.includes("resource_missing")) {
    return "not-found";
  }

  // 5. Rate Limited
  if (status === 429 || rawCode.includes("rate_limited") || rawCode.includes("too_many_requests")) {
    return "rate-limited";
  }

  // 6. Conflict / Duplicate
  if (
    status === 409 ||
    rawCode.includes("conflict") ||
    rawCode.includes("duplicate") ||
    rawCode.includes("version_mismatch")
  ) {
    return "conflict";
  }

  // 7. Provider Unavailable (AI inference / GPU worker outages)
  if (
    status === 502 ||
    status === 503 ||
    status === 504 ||
    rawCode.includes("provider_unavailable") ||
    rawCode.includes("upstream_error") ||
    rawCode.includes("model_overloaded") ||
    rawCode.includes("timeout")
  ) {
    return "provider-unavailable";
  }

  return null;
}

/**
 * Extracts a safe, human-readable copyable reference code from an error without exposing raw stacks.
 */
export function getErrorReferenceCode(error: unknown): string {
  if (!error) return `ERR-${Date.now().toString(36).toUpperCase()}`;
  const errObj = error as any;
  const ref =
    errObj?.referenceCode ||
    errObj?.refId ||
    errObj?.traceId ||
    errObj?.requestId ||
    errObj?.response?.data?.referenceCode;

  if (typeof ref === "string" && ref.trim()) {
    return ref.trim();
  }

  // Deterministic fallback reference hash
  const seed = (errObj?.message || "") + (errObj?.status || "");
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).toUpperCase().padStart(6, "0").slice(0, 8);
  return `SF-${hex}`;
}
