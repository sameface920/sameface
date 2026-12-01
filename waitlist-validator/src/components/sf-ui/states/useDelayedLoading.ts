"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export interface UseDelayedLoadingOptions {
  isLoading: boolean;
  delayMs?: number;
  minDisplayMs?: number;
  escalateMs?: number;
  timeoutMs?: number;
}

export interface UseDelayedLoadingReturn {
  showSkeleton: boolean;
  isEscalated: boolean;
  isTimedOut: boolean;
  reset: () => void;
}

/**
 * useDelayedLoading
 *
 * Prevents UI flicker by:
 * 1. Showing nothing for the first 200ms (fast queries produce zero flash).
 * 2. If shown, keeping the skeleton mounted for at least 400ms.
 * 3. Escalating after 8s ("Taking longer than usual").
 * 4. Offering manual retry after 20s.
 */
export function useDelayedLoading({
  isLoading,
  delayMs = 200,
  minDisplayMs = 400,
  escalateMs = 8000,
  timeoutMs = 20000,
}: UseDelayedLoadingOptions): UseDelayedLoadingReturn {
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [isEscalated, setIsEscalated] = useState(false);
  const [isTimedOut, setIsTimedOut] = useState(false);

  const isLoadingRef = useRef(isLoading);
  isLoadingRef.current = isLoading;

  const canHideRef = useRef(true);
  const delayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const minDisplayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const escalateTimerRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutTimerRef = useRef<NodeJS.Timeout | null>(null);

  const reset = useCallback(() => {
    if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
    if (minDisplayTimerRef.current) clearTimeout(minDisplayTimerRef.current);
    if (escalateTimerRef.current) clearTimeout(escalateTimerRef.current);
    if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);

    delayTimerRef.current = null;
    minDisplayTimerRef.current = null;
    escalateTimerRef.current = null;
    timeoutTimerRef.current = null;

    setShowSkeleton(false);
    setIsEscalated(false);
    setIsTimedOut(false);
    canHideRef.current = true;
  }, []);

  // Cleanup on true component unmount
  useEffect(() => {
    return () => {
      if (delayTimerRef.current) clearTimeout(delayTimerRef.current);
      if (minDisplayTimerRef.current) clearTimeout(minDisplayTimerRef.current);
      if (escalateTimerRef.current) clearTimeout(escalateTimerRef.current);
      if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isLoading) {
      // If a previous minDisplay was still ticking from an earlier load, cancel it
      if (minDisplayTimerRef.current) {
        clearTimeout(minDisplayTimerRef.current);
        minDisplayTimerRef.current = null;
      }
      canHideRef.current = true;

      // 1. Initial 200ms grace period
      delayTimerRef.current = setTimeout(() => {
        setShowSkeleton(true);
        canHideRef.current = false;

        // Guaranteed minimum display window (400ms)
        minDisplayTimerRef.current = setTimeout(() => {
          canHideRef.current = true;
          minDisplayTimerRef.current = null;
          // If query has finished while minDisplay was ticking, hide skeleton now
          if (!isLoadingRef.current) {
            setShowSkeleton(false);
            setIsEscalated(false);
            setIsTimedOut(false);
          }
        }, minDisplayMs);
      }, delayMs);

      // 2. 8-second slow loading escalation
      escalateTimerRef.current = setTimeout(() => {
        setIsEscalated(true);
      }, escalateMs);

      // 3. 20-second timeout
      timeoutTimerRef.current = setTimeout(() => {
        setIsTimedOut(true);
      }, timeoutMs);
    } else {
      // Query completed
      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (escalateTimerRef.current) {
        clearTimeout(escalateTimerRef.current);
        escalateTimerRef.current = null;
      }
      if (timeoutTimerRef.current) {
        clearTimeout(timeoutTimerRef.current);
        timeoutTimerRef.current = null;
      }

      // If canHide is true (either skeleton never appeared or minDisplay has finished), hide immediately
      if (canHideRef.current) {
        setShowSkeleton(false);
        setIsEscalated(false);
        setIsTimedOut(false);
      }
      // If !canHideRef.current, minDisplayTimer is still ticking and will hide when minDisplayMs finishes!
    }

    return () => {
      if (delayTimerRef.current) {
        clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (escalateTimerRef.current) {
        clearTimeout(escalateTimerRef.current);
        escalateTimerRef.current = null;
      }
      if (timeoutTimerRef.current) {
        clearTimeout(timeoutTimerRef.current);
        timeoutTimerRef.current = null;
      }
      // Note: do NOT clear minDisplayTimerRef here; let it complete its minimum display window!
    };
  }, [isLoading, delayMs, minDisplayMs, escalateMs, timeoutMs]);

  return {
    showSkeleton,
    isEscalated,
    isTimedOut,
    reset,
  };
}
