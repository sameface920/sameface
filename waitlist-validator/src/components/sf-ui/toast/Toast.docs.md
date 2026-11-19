# Toast Primitive (`@/components/sf-ui/toast`)

Accessible, stacked, SSR-safe notification toast system built with Radix Toast, an imperative store API, tone icons, polite/assertive live regions, and swipe dismissal.

## Features
- **Imperative Methods**: `toast()`, `toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`, `toast.promise()`, `toast.update()`, `toast.dismiss()`, `toast.dismissAll()`.
- **Queue & Deduplication**: Maximum 3 toasts visible simultaneously; excess requests queued cleanly; deduplicated by `id`.
- **Durations**:
  - Success / Info: 5,000ms
  - Warning: 8,000ms
  - Error: 10,000ms (or persistent)
- **Accessibility**:
  - `role="status"` with `aria-live="polite"` for non-critical updates.
  - `aria-live="assertive"` for warnings and errors.
  - Never steals keyboard focus.
  - Timer pauses on hover, focus-within, and window blur.
  - Dedicated `<ol aria-label="Notifications" />` landmark.
- **Portals**: Confined cleanly to `#sf-portal-root` inside the theme scope.

---

## Imperative Usage Example
```tsx
import { toast } from "@/components/sf-ui/toast";

// Simple message
toast.success("Character geometry locked successfully!");

// Async operation with promise tracking
await toast.promise(
  renderCartoonScene(sceneId),
  {
    loading: "Rendering Hindi lip-sync audio...",
    success: (result) => `Scene rendered! Duration: ${result.duration}s`,
    error: "Failed to render video scene. Please try again.",
  }
);

// Custom action (Undo)
toast.info("1 project moved to trash", {
  action: {
    label: "Undo",
    onClick: () => restoreProject(projectId),
  },
});
```
