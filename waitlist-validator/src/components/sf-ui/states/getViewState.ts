import type { QueryResultLike, GetViewStateOptions, ViewState } from "./types";
import { mapApiErrorToSpecificState } from "./mapApiError";

/**
 * Universal state resolver mapping a TanStack Query (or custom async state)
 * to exactly one canonical Sameface ViewState.
 *
 * Rules Enforced:
 * 1. Never show a blank screen.
 * 2. Never discard data that is still valid just because a refresh failed (transition to 'error-stale').
 * 3. Distinguish initial first-use empty vs filtered empty.
 */
export function getViewState<T = any>(
  query: QueryResultLike<T>,
  options: GetViewStateOptions<T> = {}
): ViewState {
  const {
    hasFilters = false,
    isCleared = false,
    isPermissionDenied = false,
    isAwaitingUpstream = false,
    isEmpty: customIsEmpty,
  } = options;

  const hasData = query.data !== undefined && query.data !== null;

  // 1. Error handling
  if (query.isError || query.status === "error") {
    // Stale Data Protection: If prior valid data exists, NEVER drop to error-initial
    if (hasData) {
      return "error-stale";
    }

    // Specific domain errors from API problem details
    const specific = mapApiErrorToSpecificState(query.error);
    if (specific) {
      return specific;
    }

    return "error-initial";
  }

  // 2. Initial Loading (No data available yet)
  const isInitialPending =
    (query.isLoading || query.status === "pending") && !hasData;

  if (isInitialPending) {
    return "loading-initial";
  }

  // 3. Background Refreshing (Valid data exists while refetching in background)
  const isBackgroundFetching =
    Boolean(query.isFetching || query.isRefetching || query.fetchStatus === "fetching") &&
    hasData;

  if (isBackgroundFetching) {
    return "refreshing";
  }

  // 4. Empty State Detection
  let isEmpty = false;
  if (customIsEmpty) {
    isEmpty = customIsEmpty(query.data as T);
  } else if (Array.isArray(query.data)) {
    isEmpty = query.data.length === 0;
  } else if (query.data && typeof query.data === "object") {
    const obj = query.data as any;
    if (Array.isArray(obj.items)) {
      isEmpty = obj.items.length === 0;
    } else if (Array.isArray(obj.data)) {
      isEmpty = obj.data.length === 0;
    } else if (typeof obj.total === "number" && obj.total === 0) {
      isEmpty = true;
    }
  }

  if (isEmpty) {
    if (isPermissionDenied) return "empty-no-access";
    if (isCleared) return "empty-cleared";
    if (isAwaitingUpstream) return "empty-not-yet";
    if (hasFilters) return "empty-filtered";
    return "empty-first";
  }

  // 5. Ready (Non-empty interactive data available)
  return "ready";
}
