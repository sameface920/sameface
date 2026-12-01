import { describe, it, expect } from "vitest";
import { getViewState } from "./getViewState";
import { mapApiErrorToSpecificState, getErrorReferenceCode } from "./mapApiError";

describe("Sameface State Model & getViewState Resolver", () => {
  it("resolves to loading-initial when pending and no data exists", () => {
    const state = getViewState({
      isLoading: true,
      data: undefined,
    });
    expect(state).toBe("loading-initial");
  });

  it("resolves to refreshing when fetching in background with existing data", () => {
    const state = getViewState({
      data: [{ id: "char-1", name: "Aria" }],
      isFetching: true,
      isLoading: false,
    });
    expect(state).toBe("refreshing");
  });

  it("resolves to ready when non-empty data is available", () => {
    const state = getViewState({
      data: [{ id: "char-1", name: "Aria" }],
      isLoading: false,
      isFetching: false,
    });
    expect(state).toBe("ready");
  });

  it("resolves to empty-first when data is empty array and no filters active", () => {
    const state = getViewState({
      data: [],
      isLoading: false,
    });
    expect(state).toBe("empty-first");
  });

  it("resolves to empty-filtered when data is empty and hasFilters is true", () => {
    const state = getViewState(
      {
        data: [],
        isLoading: false,
      },
      { hasFilters: true }
    );
    expect(state).toBe("empty-filtered");
  });

  it("resolves to empty-cleared when isCleared is true", () => {
    const state = getViewState(
      {
        data: [],
        isLoading: false,
      },
      { isCleared: true }
    );
    expect(state).toBe("empty-cleared");
  });

  it("resolves to empty-no-access when isPermissionDenied is true", () => {
    const state = getViewState(
      {
        data: [],
        isLoading: false,
      },
      { isPermissionDenied: true }
    );
    expect(state).toBe("empty-no-access");
  });

  it("resolves to empty-not-yet when isAwaitingUpstream is true", () => {
    const state = getViewState(
      {
        data: [],
        isLoading: false,
      },
      { isAwaitingUpstream: true }
    );
    expect(state).toBe("empty-not-yet");
  });

  it("CRITICAL RULE: resolves to error-stale when refresh fails but prior valid data exists", () => {
    const state = getViewState({
      data: [{ id: "ep-1", title: "Pilot" }],
      isError: true,
      error: new Error("Network timeout"),
    });
    // Never discard valid data that can still be displayed
    expect(state).toBe("error-stale");
  });

  it("resolves to error-initial when initial request fails with no prior data", () => {
    const state = getViewState({
      data: undefined,
      isError: true,
      error: new Error("Server error"),
    });
    expect(state).toBe("error-initial");
  });

  it("resolves specific API problem-details error states", () => {
    expect(
      getViewState({ isError: true, error: { status: 403, code: "forbidden" } })
    ).toBe("forbidden");

    expect(
      getViewState({ isError: true, error: { status: 404, code: "not_found" } })
    ).toBe("not-found");

    expect(
      getViewState({ isError: true, error: { status: 429, code: "rate_limited" } })
    ).toBe("rate-limited");

    expect(
      getViewState({ isError: true, error: { status: 402, code: "insufficient_credits" } })
    ).toBe("insufficient-credits");

    expect(
      getViewState({ isError: true, error: { status: 503, code: "provider_unavailable" } })
    ).toBe("provider-unavailable");

    expect(
      getViewState({ isError: true, error: { status: 409, code: "conflict" } })
    ).toBe("conflict");

    expect(
      getViewState({ isError: true, error: { message: "fetch failed (network error)" } })
    ).toBe("offline");
  });

  it("extracts clean copyable reference codes without exposing stack traces", () => {
    const refCode = getErrorReferenceCode({ status: 500, message: "Internal crash" });
    expect(refCode.startsWith("SF-")).toBe(true);

    const customRef = getErrorReferenceCode({ referenceCode: "REF-12345" });
    expect(customRef).toBe("REF-12345");
  });
});
