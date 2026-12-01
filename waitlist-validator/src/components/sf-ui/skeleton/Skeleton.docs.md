# Skeleton Primitive (`@/components/sf-ui/skeleton`)

Server-component compatible, compositor-friendly skeleton loading placeholders with pure CSS animations, strict layout stability, and polite unified screen-reader status announcements.

## Features
- **Server Component Compatible**: Zero client-side JavaScript execution; pure CSS and HTML.
- **Zero Layout Shift (CLS Protection)**: `SkeletonBlock` enforces either `aspectRatio` or explicit `width` & `height` via TypeScript.
- **Accessible Grouping**: `SkeletonGroup` places `aria-busy="true"` on the parent container and emits a single, polite visually hidden live announcement ("Loading content...") rather than flooding screen readers with dozens of announcements. Individual skeleton shapes are marked `aria-hidden="true"`.
- **Compositor-Friendly Animation**: Opacity keyframes animate on GPU compositor thread; automatically paused under `prefers-reduced-motion`.
- **Pre-Built Compositions**: `SkeletonCard`, `SkeletonListRow`, `SkeletonTableRow`.

---

## Props Reference

### `Skeleton`
| Prop | Type | Default | Description |
|---|---|---|---|
| `width` | `string \| number` | `'100%'` | Inline width dimension |
| `height` | `string \| number` | — | Block height dimension |
| `borderRadius` | `string` | `var(--sf-radius-sm)` | Corner radius override |

### `SkeletonBlock`
Requires either `aspectRatio` or both `width` and `height`.

### `SkeletonText`
| Prop | Type | Default | Description |
|---|---|---|---|
| `lines` | `number` | `3` | Number of text lines |
| `lastLineShorter` | `boolean` | `true` | Renders the final line at 65% width to mimic natural paragraph endings |

---

## Example
```tsx
import { SkeletonGroup, SkeletonCard } from "@/components/sf-ui/skeleton";

<SkeletonGroup loadingLabel="Loading AI cartoon scenes...">
  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
    <SkeletonCard />
    <SkeletonCard />
    <SkeletonCard />
  </div>
</SkeletonGroup>
```
