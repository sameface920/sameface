# Sameface UI Primitives Architecture & Guidelines

> **SCOPE GUARANTEE**: All UI primitives in `@/components/sf-ui/` live exclusively within the `/newhomepage` route group and its child routes. The live waitlist page remains completely untouched and frozen.

---

## 1. Architectural Principles
1. **Semantic Token Only**: Primitives use **only** `var(--sf-*)` tokens. No raw hex, rgba, shadows, or hardcoded fonts.
2. **CSS Modules Isolation**: Each primitive has an isolated `Component.module.css` file. No Tailwind utility class strings are embedded inside `sf-ui` components.
3. **Strict Scoped Portals**: Portaled components (`Dialog`, `Select`, `Toast`) must render inside `#sf-portal-root` located within `#sf-theme-root`. They never mount directly to `document.body`, guaranteeing light/dark theme tokens always inherit.
4. **Server Component Compatibility**: `Button`, `Skeleton`, and foundational presentation helpers are pure Server Components (no `'use client'`). Only interactive elements (`Dialog`, `Select`, `Tabs`, `Toast`, and interactive `Input`) use `'use client'`.
5. **Polymorphic asChild**: Powered by `@radix-ui/react-slot` to allow rendering primitives as Next.js `Link` or custom containers without unwanted button semantics on anchor elements.

---

## 2. The Scoped Portal Rule
Radix primitives default to `document.body` for portal destinations. Because our design tokens and theme modes (`[data-sf-theme="light" | "dark"]`) are strictly scoped to `#sf-theme-root`, rendering in `document.body` leaves components in an unstyled or un-themed state.

```tsx
// Correct Implementation in sf-ui
import { useSfPortalContainer } from "../portal/SfPortalContext";

const portalContainer = useSfPortalContainer();
<RadixDialog.Portal container={portalContainer}>
  ...
</RadixDialog.Portal>
```

---

## 3. How to Add a New Primitive
When building a new component for `sf-ui`:
1. **Folder**: Create `src/components/sf-ui/<name>/`.
2. **Files Required**:
   - `<Name>.tsx`: Implementation with `forwardRef`, typed props, logical properties.
   - `<Name>.module.css`: CSS module using only `--sf-*` tokens.
   - `index.ts`: Named exports.
   - `<Name>.test.tsx`: Component tests with `@testing-library/react` and `vitest-axe`.
   - `<Name>.docs.md`: Complete documentation.
3. **Re-export**: Add to `src/components/sf-ui/index.ts`.
4. **Waitlist Verification**: Run `npm run check:frozen` to guarantee zero impact on live waitlist assets.

---

## 4. Definition of Done (DOD) Checklist
- [x] Zero frozen waitlist files touched (`check-waitlist-frozen.ts` passes).
- [x] 100% token driven via `var(--sf-*)` (no hardcoded colors).
- [x] Tested with `vitest-axe` in light and dark themes (0 accessibility violations).
- [x] Keyboard navigable (Tab order, Space, Enter, Escape, Arrow keys).
- [x] Logical CSS properties (`margin-inline`, `padding-block`, `inset-inline-*`) for complete RTL support.
- [x] Coarse pointer touch target ≥ 44px.
- [x] `prefers-reduced-motion` and `forced-colors` high contrast support.
- [x] SSR safe (no window/document access during SSR, zero hydration mismatches).

---

## 5. Architectural Decision Log
- **Decision 1: CSS Modules over Tailwind in Primitives**: Keeps primitives decoupled from Tailwind's build scanner and ensures no unexpected utility classes leak into the global CSS bundle loaded by the waitlist page.
- **Decision 2: Scoped `#sf-portal-root`**: Keeps all portaled overlays within the DOM subtree governed by `SfThemeScope`, allowing instantaneous theme toggling to apply to modals and toasts simultaneously.
- **Decision 3: Server Component compatibility for Button & Skeleton**: Minimizes client-side JS bundle on static marketing pages while offering interactive slots when needed.
