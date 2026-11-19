import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useDelayedLoading } from "./useDelayedLoading";

describe("useDelayedLoading Hook (Anti-Flicker & Escalation)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("does not show skeleton during the initial 200ms grace period", () => {
    const { result, rerender } = renderHook(
      ({ isLoading }) => useDelayedLoading({ isLoading }),
      { initialProps: { isLoading: true } }
    );

    expect(result.current.showSkeleton).toBe(false);

    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(result.current.showSkeleton).toBe(false);

    rerender({ isLoading: false });
    expect(result.current.showSkeleton).toBe(false);
  });

  it("shows skeleton after 200ms delay", () => {
    const { result } = renderHook(
      ({ isLoading }) => useDelayedLoading({ isLoading }),
      { initialProps: { isLoading: true } }
    );

    act(() => {
      vi.advanceTimersByTime(201);
    });

    expect(result.current.showSkeleton).toBe(true);
    expect(result.current.isEscalated).toBe(false);
    expect(result.current.isTimedOut).toBe(false);
  });

  it("keeps skeleton mounted for at least 400ms once shown, preventing visual jitter", () => {
    const { result, rerender } = renderHook(
      ({ isLoading }) => useDelayedLoading({ isLoading }),
      { initialProps: { isLoading: true } }
    );

    // 200ms delay passes, skeleton appears
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current.showSkeleton).toBe(true);

    // Query finishes 50ms after skeleton showed (at 250ms total)
    act(() => {
      vi.advanceTimersByTime(50);
    });
    rerender({ isLoading: false });

    // Enforce min display: skeleton must STILL be visible!
    expect(result.current.showSkeleton).toBe(true);

    // Advance 250ms (total time = 500ms; skeleton has been shown for 300ms < 400ms)
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(result.current.showSkeleton).toBe(true);

    // Advance remaining 105ms (total time = 605ms; skeleton has been shown for 405ms > 400ms)
    act(() => {
      vi.advanceTimersByTime(105);
    });
    expect(result.current.showSkeleton).toBe(false);
  });

  it("escalates after 8 seconds with polite notification", () => {
    const { result } = renderHook(
      ({ isLoading }) => useDelayedLoading({ isLoading }),
      { initialProps: { isLoading: true } }
    );

    act(() => {
      vi.advanceTimersByTime(8001);
    });

    expect(result.current.showSkeleton).toBe(true);
    expect(result.current.isEscalated).toBe(true);
    expect(result.current.isTimedOut).toBe(false);
  });

  it("times out after 20 seconds offering retry", () => {
    const { result } = renderHook(
      ({ isLoading }) => useDelayedLoading({ isLoading }),
      { initialProps: { isLoading: true } }
    );

    act(() => {
      vi.advanceTimersByTime(20001);
    });

    expect(result.current.showSkeleton).toBe(true);
    expect(result.current.isEscalated).toBe(true);
    expect(result.current.isTimedOut).toBe(true);
  });

  it("resets all states when reset is called", () => {
    const { result } = renderHook(
      ({ isLoading }) => useDelayedLoading({ isLoading }),
      { initialProps: { isLoading: true } }
    );

    act(() => {
      vi.advanceTimersByTime(20001);
    });
    expect(result.current.isTimedOut).toBe(true);

    act(() => {
      result.current.reset();
    });

    expect(result.current.showSkeleton).toBe(false);
    expect(result.current.isEscalated).toBe(false);
    expect(result.current.isTimedOut).toBe(false);
  });
});
