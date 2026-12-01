import { useId } from "react";

/**
 * useSafeId
 * Hydration-safe id generation using React 18/19 `useId`.
 * If an explicit `id` prop is supplied, it is used instead.
 * Never uses Math.random.
 */
export function useSafeId(providedId?: string, prefix = "sf"): string {
  const generatedId = useId();
  if (providedId) return providedId;
  return `${prefix}-${generatedId}`;
}
