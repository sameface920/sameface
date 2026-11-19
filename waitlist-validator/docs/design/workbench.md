# Sameface Component Workbench & Automated Accessibility (Axe) Architecture

## 1. Executive Summary & Decision Gate Record

The Sameface UI primitives (`Button`, `Input`, `Select`, `Dialog`, `Toast`, `Tabs`, `Skeleton`, `FormField`) require an enterprise and production-grade, dev-only component workbench with automated accessibility (axe-core) validation, interactive state matrices, visual regression baselines, and complete isolation from production code.

### Decision Gate Result: Fallback Component Harness Path Selected

**Context**: Storybook 8.6.x was evaluated as the preferred tool. However, Storybook's React-Vite builder (`@storybook/react-vite`) currently specifies a strict peer dependency of `vite: "^4.0.0 || ^5.0.0 || ^6.0.0"`. The Sameface project environment operates with **Vite 8.3.5** (required by `vitest@5.0.5`), which causes `npm error code ERESOLVE` during dependency resolution. Furthermore, forcing installation via `--legacy-peer-deps` introduces over 260 transitive packages (~300 MB) into `node_modules` with significant risk of dependency hoisting leaks.

**Decision**: In strict accordance with Phase 0, Step 5 (Decision Gate) and Step 6 (Fallback), we chose the **Fallback Component Harness** implemented natively under `/newhomepage/design-system`.

**Key Benefits of the Component Harness**:
1. **Zero New Dependencies**: Uses existing devDependencies (`@axe-core/playwright`, `@playwright/test`, `@testing-library/react`, `vitest`).
2. **100% Guaranteed Isolation**: Lives solely inside the new route group (`/newhomepage/design-system/*`), completely outside any frozen waitlist routes or shared bundles.
3. **Deterministic & Production-Blocked**: Returns HTTP `404` in production mode unless explicitly enabled via `SHOWCASE_ENABLED="true"` for automated CI runs; emits `robots: noindex, nofollow`.
4. **Native Token Fidelity**: Seamlessly renders inside `SfThemeScope` with live CSS variable inheritance, native `@radix-ui/react-direction` RTL switching, and portal rendering to `#sf-portal-root`.
5. **Exact CSF Story Compatibility**: Stories are authored in standard Component Story Format (CSF) with TypeScript (`*.stories.tsx`), ensuring full forward-compatibility when Storybook natively stabilizes Vite 8 support.

---

## 2. Workbench Architecture & Isolation Design

```
apps/web/src/components/sf-ui/
├── [component]/
│   ├── Component.tsx           # Production primitive (CSS Modules + tokens only)
│   ├── Component.module.css    # Scoped styles using var(--sf-*)
│   ├── Component.stories.tsx   # CSF Story specifications, states, and play functions
│   ├── Component.test.tsx      # Vitest component & unit tests
│   └── Component.docs.md       # Architectural specifications & a11y contracts
```

### Routing & Matrix Structure
The workbench is available at `/newhomepage/design-system`:
- **Showcase Dashboard**: `/newhomepage/design-system` — Full overview of all components with interactive controls.
- **Component Matrices**: `/newhomepage/design-system/[component]`
  - `/newhomepage/design-system/button`
  - `/newhomepage/design-system/input`
  - `/newhomepage/design-system/select`
  - `/newhomepage/design-system/dialog`
  - `/newhomepage/design-system/toast`
  - `/newhomepage/design-system/tabs`
  - `/newhomepage/design-system/skeleton`
  - `/newhomepage/design-system/form-field`

### URL Query Controls
The harness parses URL parameters to enable deterministic testing and shareable states:
- `?theme=light | dark | system` (Sets `data-sf-theme` on `SfThemeScope`)
- `?dir=ltr | rtl` (Sets direction on `DirectionProvider`)
- `?motion=reduced | normal` (Emulates reduced motion via `data-sf-motion="reduced"`)
- `?forcedColors=active | none` (Applies high-contrast system colors simulation)
- `?story=[storyName]` (Isolates a single story or state)

---

## 3. Automated Accessibility (Axe-Core) Quality Gate

The workbench integrates `@axe-core/playwright` to execute automated WCAG evaluations on every component across multiple themes and directions:

### Ruleset
- **WCAG 2.0, 2.1, 2.2**: Levels A & AA
- **Axe Best Practices**: Enabled
- **Color Contrast**: Enforced against live computed `--sf-*` design tokens

### Violation Policy
- **Critical & Serious**: Immediate CI build failure.
- **Moderate & Minor**: Fails CI unless cataloged in `tests/design/a11y-exceptions.json`.

### Exception Policy (`a11y-exceptions.json`)
Any temporary exception must specify:
```json
{
  "storyId": "select-500-options",
  "ruleId": "scrollable-region-focusable",
  "selector": ".sf-select-viewport",
  "reason": "Scrollable viewport managed via roving tabindex on children",
  "owner": "Design System Team",
  "createdAt": "2026-10-27",
  "expiresAt": "2027-01-25"
}
```
Exceptions older than 90 days or exceptions that no longer trigger will fail the CI check.

---

## 4. Visual & Cross-Browser Regression

Automated Playwright tests capture visual regression baselines for the `AllStates` matrix stories:
- **Viewports**: 375px (mobile) and 1280px (desktop)
- **Themes**: Light and Dark
- **Directions**: LTR and RTL
- **Browsers**: Chromium, Firefox, WebKit
- **Wait Condition**: `document.fonts.ready` and complete animation stabilization (`prefers-reduced-motion: reduce`)

---

## 5. Accessibility Testing Limits & Manual Review Checklist

Automated accessibility tools (such as axe-core) catch approximately 30-50% of real-world accessibility barriers. Automated passes do NOT replace manual verification.

### Manual Verification Checklist (Before Release)
1. **Screen Reader Testing**:
   - macOS / iOS: VoiceOver on Safari.
   - Windows: NVDA on Firefox / Chrome.
   - Android: TalkBack on Chrome.
   - *Verify*: Dialog titles and descriptions announced upon opening; Toast live updates announced without stealing focus; Select options announced with item count and position; Tabs report selection state and panel connection.
2. **Keyboard-Only Traversal**:
   - Tab / Shift+Tab traversal follows visual reading order.
   - Esc closes Dialog and Select popup, returning focus to the trigger.
   - Arrow keys navigate Tabs (roving tabindex) and Select items.
   - Space and Enter activate Buttons and toggle Input clear/reveal controls.
3. **Reflow & Text Spacing**:
   - 400% zoom at 1280px viewport (320px CSS width) causes no horizontal scrolling (WCAG 1.4.10 Reflow).
   - Line height increased to 1.5x, paragraph spacing to 2x, word spacing to 0.16x without text clipping (WCAG 1.4.12 Text Spacing).
4. **Touch Target Size**:
   - Coarse pointer touch targets meet 44x44px minimum bounding box (WCAG 2.5.5 / 2.5.8 Target Size).
