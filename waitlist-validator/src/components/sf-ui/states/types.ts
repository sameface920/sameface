/**
 * Sameface UI State Management Types
 * Unified vocabulary for loading, empty, and error states.
 */

export type LoadingViewState = "loading-initial" | "refreshing";

export type EmptyViewState =
  | "empty-first"
  | "empty-filtered"
  | "empty-cleared"
  | "empty-no-access"
  | "empty-not-yet";

export type SpecificErrorViewState =
  | "forbidden"
  | "not-found"
  | "offline"
  | "rate-limited"
  | "insufficient-credits"
  | "provider-unavailable"
  | "conflict";

export type ErrorViewState =
  | "error-initial"
  | "error-stale"
  | SpecificErrorViewState;

export type ViewState =
  | LoadingViewState
  | "ready"
  | EmptyViewState
  | ErrorViewState;

/**
 * Standard RFC 7807 Problem Details representation
 */
export interface ApiProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  referenceCode?: string;
  [key: string]: any;
}

/**
 * Minimal query result shape compatible with TanStack Query and custom fetchers
 */
export interface QueryResultLike<T = any> {
  data?: T | null;
  isLoading?: boolean;
  isFetching?: boolean;
  isError?: boolean;
  error?: unknown;
  isRefetching?: boolean;
  status?: "pending" | "error" | "success";
  fetchStatus?: "fetching" | "paused" | "idle";
}

export interface GetViewStateOptions<T = any> {
  hasFilters?: boolean;
  isCleared?: boolean;
  isPermissionDenied?: boolean;
  isAwaitingUpstream?: boolean;
  isEmpty?: (data: T) => boolean;
}
