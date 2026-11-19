# Sameface Loading, Empty & Error State Architecture

> **SCOPE GUARANTEE**: All state components, hooks, utilities, and route handlers exist exclusively within `@/components/sf-ui/` and the `/newhomepage` route group. The live waitlist page is **LIVE and FROZEN**; zero frozen files, global stylesheets, root configs, or root error handlers are modified.

---

## 1. The Universal State Model

Every data-driven view in Sameface is in **exactly one** of the following states at any given moment:

```mermaid
stateDiagram-v2
    [*] --> LoadingInitial: Mount (No Cache)
    LoadingInitial --> Ready: Query Success (Items > 0)
    LoadingInitial --> EmptyFirst: Query Success (Items = 0, No Filters)
    LoadingInitial --> EmptyFiltered: Query Success (Items = 0, Active Filters)
    LoadingInitial --> ErrorInitial: Query Error (No Prior Data)

    Ready --> Refreshing: Background Refetch Triggered
    EmptyFirst --> Refreshing: Background Refetch Triggered
    EmptyFiltered --> Refreshing: Background Refetch Triggered

    Refreshing --> Ready: Refetch Success (Items > 0)
    Refreshing --> EmptyFirst: Refetch Success (Items = 0, No Filters)
    Refreshing --> EmptyFiltered: Refetch Success (Items = 0, Active Filters)
    Refreshing --> ErrorStale: Refetch Error (Preserve Old Data)

    ErrorStale --> Refreshing: User Retries / Poll
    ErrorInitial --> LoadingInitial: User Retries

    state SpecificErrors {
        Forbidden
        NotFound
        Offline
        RateLimited
        InsufficientCredits
        ProviderUnavailable
        Conflict
    }

    LoadingInitial --> SpecificErrors: Error with API Problem Code
    Refreshing --> ErrorStale: Specific Error (Data Preserved + Banner/Toast)
```

### Complete State Vocabulary

| State Identifier | Category | Definition & Behavior |
| :--- | :--- | :--- |
| `loading-initial` | Loading | Initial fetch in flight; no cached data exists. Display dimensioned skeleton (after 200ms grace period). |
| `refreshing` | Loading | Existing valid data is displayed while a background refetch runs. Show subtle non-moving `"Updating..."` chip. Content does not shift or flash. |
| `ready` | Content | Data successfully loaded and non-empty. Full interactive UI rendered. |
| `empty-first` | Empty | View loaded with 0 items; user has not yet created anything. Display invitation to create, mascot illustration, and getting-started action. |
| `empty-filtered` | Empty | View loaded with 0 items resulting from active search, filter, or date criteria. Display clear filters action. |
| `empty-cleared` | Empty | All items were deliberately deleted or dismissed. Offer `Undo` button if reversible. |
| `empty-no-access` | Empty | User lacks permission to view items in this workspace. Explain role and provide link to contact owner. |
| `empty-not-yet` | Empty | Content is dependent on an upstream asynchronous process (e.g., *"Your first episode will appear here when rendering completes"*). |
| `error-initial` | Error | Initial request failed and no cached data is available. Show full-page/container error state with copyable reference code and `Retry`. |
| `error-stale` | Error | Background refetch failed, but previous data remains valid. **Never discard data**. Keep data visible and display non-blocking retry toast/banner. |
| `forbidden` | Error | HTTP 403 / `forbidden`. User lacks access rights. Provide upgrade or owner-request action. |
| `not-found` | Error | HTTP 404 / `not_found`. Resource does not exist or was deleted. Provide navigation back to safety. |
| `offline` | Error | Browser network disconnected (`navigator.onLine === false`). Provide offline prompt and auto-reconnect hook. |
| `rate-limited` | Error | HTTP 429 / `rate_limited`. Request quota exceeded. Show cooldown timer and retry. |
| `insufficient-credits`| Error | Account generation balance exhausted. Show link to billing/top-up. |
| `provider-unavailable`| Error | Downstream AI inference engine temporary outage. Show status page link and automatic backoff retry. |
| `conflict` | Error | HTTP 409 / `conflict`. Concurrency mismatch or duplicate slug. Provide conflict resolution dialog. |

---

## 2. Universal State Invariants (The Non-Negotiable Rules)

1. **Never Show a Blank Screen**: Every container must render a structural skeleton, empty state, or descriptive error.
2. **Never Show a Lone Spinner for Content Areas**: Spinners are permitted **only** inside buttons (action loading) or small inline chips. Content areas must use structured layout skeletons.
3. **Never Discard Stale Data on Refetch Failure**: An error during background sync must transition to `error-stale`, preserving the user's working context and rendering a non-blocking toast or header alert with a retry action.
4. **Never Expose Raw Errors or Stack Traces**: Stack traces, unformatted JSON, and internal database errors are strictly forbidden in user-facing UI. Every error must map to an i18n message key and display a copyable reference code (`ref: <short-id>`).
5. **Zero Cumulative Layout Shift (CLS = 0)**: Skeletons must mimic the exact bounding box, padding, and aspect ratio of their target content.
6. **No Flicker (200ms Delay / 400ms Minimum Display)**: Micro-loads under 200ms render nothing. Once a skeleton appears, it remains for at least 400ms to avoid sensory jitter.
7. **Escalation Protocol**: After 8 seconds of sustained loading, display a polite reassurance (*"This is taking longer than usual"*). After 20 seconds, offer a manual `Retry` button.
8. **Long-Running Jobs Are Not "Loading"**: Asynchronous operations (video rendering, voice cloning) must use the `JobProgress` pattern (percent, step counter, ETA, queue position, last updated timestamp, cancellation trigger).

---

## 3. Loading Architecture

### Component Hierarchy
- **`SkeletonPage`**: Top-level page skeleton with breadcrumb, header, and content slots.
- **`SkeletonCardGrid`**: Responsive CSS grid (characters, project library, style templates) with 16:9 media blocks.
- **`SkeletonList`**: Vertical list with avatars, metadata lines, and trailing actions (episodes, assets).
- **`SkeletonTable`**: Tabular layout with column header cells and alternating rows.
- **`SkeletonDetail`**: Split layout with primary media canvas and collapsible inspector controls.
- **`SkeletonForm`**: FormField skeletons with labels, input boxes, and action button bar.
- **`TopProgressBar`**: Non-blocking top route progress bar for `/newhomepage` navigation transitions.
- **`RefreshingChip`**: Subtle `"Updating..."` status chip with polite ARIA live region.

### The `useDelayedLoading` Hook
```ts
const { showSkeleton, isEscalated, isTimedOut } = useDelayedLoading({
  isLoading: query.isLoading,
  delayMs: 200,      // Grace period before displaying skeleton
  minDisplayMs: 400, // Minimum time skeleton remains mounted
  escalateMs: 8000,  // "Taking longer than usual" trigger
  timeoutMs: 20000,  // Manual retry trigger
});
```

---

## 4. Empty State Architecture

### Variants & Intent
1. **`first-use`**: Welcomes new creators. Explains what belongs here and highlights the primary creation CTA.
2. **`filtered`**: Explains that active search queries or filters yielded zero results. Displays `"Clear Filters"` button.
3. **`no-access`**: Clarifies permission boundaries. Directs user to team admin.
4. **`cleared`**: Confirms all items have been deleted. Offers `"Undo"` if reversible.
5. **`not-yet`**: Explains dependency on asynchronous background workflows.

### Mascot SVG Illustrations
Each empty state utilizes a bespoke, lightweight inline SVG (< 3 KB) rendered with Sameface tokens:
- **`IllustrationCharacters`**: Mascot easel for character generation.
- **`IllustrationEpisodes`**: Film clapperboard for timeline episodes.
- **`IllustrationLibrary`**: Media folder for asset manager.
- **`IllustrationSearch`**: Magnifying glass for filtered search empty results.
- **`IllustrationBilling`**: Receipt coin for invoice history.
- **`IllustrationNotifications`**: Inbox bell for alerts.

All SVGs adapt to `[data-sf-theme="light" | "dark"]` via CSS variables (`--sf-color-text-subtle`, `--sf-color-border-subtle`, `--sf-color-brand-primary`).

---

## 5. Error Taxonomy & Problem-Details Mapping

Incoming API errors adhere to RFC 7807 (Problem Details). The `mapApiErrorToViewState` utility resolves backend error codes to frontend states:

```ts
export type ApiErrorCode =
  | "validation_failed"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "rate_limited"
  | "insufficient_credits"
  | "provider_unavailable"
  | "network_error"
  | "internal_error";
```

### Presentation Formats
1. **`ErrorState` (Full-Page / Container)**: Used when `error-initial` occurs. Replaces the main canvas.
2. **`ErrorAlert` (Card / Section)**: Inline banner for component-level failures.
3. **`StaleDataToast`**: Non-blocking notification used for `error-stale` refetch failures.
4. **`RouteErrorBoundary` (`error.tsx`)**: Next.js route boundary capturing uncaught render errors with copyable trace codes and recovery buttons.

---

## 6. Accessibility & ARIA Contracts

- **Loading Regions**: Marked with `aria-busy="true"` and a single polite screen reader announcement (`aria-live="polite"` via `VisuallyHidden`). Individual skeletons are marked `aria-hidden="true"`.
- **Refreshing Chips**: Announce `"Updating content..."` politely without interrupting screen reader speech.
- **Empty States**: Headings use configurable levels (`h2` default) linked via `aria-labelledby`.
- **Error States**: Root error containers use `role="alert"` with assertive announcements for primary failures and polite announcements for background refresh failures.
- **Focus Preservation**: When transitioning from `loading-initial` to `ready`, focus is never reset to `<body>`. If a user triggered an action, focus remains on the initiating element or the first newly mounted interactive element.
