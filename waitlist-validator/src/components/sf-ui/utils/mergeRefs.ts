import type { Ref, MutableRefObject } from "react";

/**
 * Merges multiple refs into a single ref callback.
 * Safely handles callback refs, object refs, null and undefined.
 */
export function mergeRefs<T>(...refs: (Ref<T> | undefined | null)[]): (node: T | null) => void {
  return (node: T | null) => {
    refs.forEach((ref) => {
      if (!ref) return;
      if (typeof ref === "function") {
        ref(node);
      } else {
        try {
          (ref as MutableRefObject<T | null>).current = node;
        } catch {
          // In case ref is immutable
        }
      }
    });
  };
}
