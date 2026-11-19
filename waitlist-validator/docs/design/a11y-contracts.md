# Accessibility & Keyboard Interaction Contracts

This document enumerates the accessibility contracts, keyboard navigation standards, and ARIA attributes for all Sameface UI primitives.

---

## 1. Button & IconButton
- **Keyboard**:
  - `Space` / `Enter`: Triggers `onClick`.
  - `Tab`: Navigates in and out of the button.
- **ARIA & Roles**:
  - `role="button"` (native button element).
  - `aria-busy="true"` when in `loading` state. Focus is retained, preventing focus bounce.
  - `aria-disabled="true"` for soft-disabled buttons with `disabledReason`.
  - `IconButton`: TypeScript strictly enforces either `aria-label` or `aria-labelledby`.
  - `ButtonGroup`: `role="group"` with required `aria-label`.

---

## 2. Input & FormField
- **Keyboard**:
  - Standard text input navigation (Home, End, ArrowLeft, ArrowRight).
  - Number input: Scroll wheel value alteration is blocked to prevent accidental number changes.
- **ARIA & Roles**:
  - `aria-invalid="true"` rendered dynamically when invalid.
  - `aria-required="true"` rendered when required.
  - `aria-describedby` links to both `FormDescription` and `FormErrorMessage`.
  - `FormErrorMessage`: `role="alert"` and `aria-live="polite"` announced only when the error changes.
  - Character counter: Polite live region throttled to announce character counts without overwhelming screen readers.
  - Password reveal button: `aria-pressed="true|false"` with descriptive label (`Show password` / `Hide password`).

---

## 3. Select
- **Keyboard**:
  - `Space` / `Enter`: Opens and closes dropdown or selects item.
  - `ArrowDown` / `ArrowUp`: Navigates options with active roving highlight.
  - `Home` / `End`: Navigates to first/last option.
  - `Escape`: Dismisses dropdown without selection.
  - Typeahead: Typing characters focuses matching items.
- **ARIA & Roles**:
  - `role="combobox"` on Trigger, `role="listbox"` on Content, `role="option"` on Items.
  - `aria-expanded` and `aria-selected` synchronized.
  - Portaled into `#sf-portal-root` inside scoped theme container.

---

## 4. Dialog & AlertDialog
- **Keyboard**:
  - `Escape`: Closes dialog (unless `preventClose` or `loading` is active).
  - `Tab` / `Shift+Tab`: Focus trapped strictly within active dialog content.
  - On open: Focus directed to `initialFocusRef` or first interactive element.
  - On close: Focus returned to the element that triggered the dialog.
- **ARIA & Roles**:
  - `Dialog`: `role="dialog"`, `aria-modal="true"`.
  - `AlertDialog`: `role="alertdialog"`, `aria-modal="true"`. Initial focus on Cancel button to prevent accidental destructive confirmations.
  - Required `aria-labelledby` linked to `DialogTitle` and optional `aria-describedby` linked to `DialogDescription`.

---

## 5. Toast
- **Keyboard**:
  - Hotkey jump: Users can focus notifications viewport via keyboard shortcut.
  - Toasts never steal focus upon appearing.
- **ARIA & Roles**:
  - `role="status"`.
  - `aria-live="polite"` for informational and success updates.
  - `aria-live="assertive"` for warning and error updates.
  - Region landmark labeled with `aria-label="Notifications"`.
  - Auto-dismiss paused when hovered or focused.

---

## 6. Tabs
- **Keyboard**:
  - `ArrowLeft` / `ArrowRight` (horizontal) or `ArrowUp` / `ArrowDown` (vertical): Cycles between tabs with roving tabindex.
  - `Home` / `End`: Jumps to first or last tab.
  - Respects RTL direction: `ArrowRight` moves to previous tab in RTL.
- **ARIA & Roles**:
  - `role="tablist"` on list.
  - `role="tab"` with `aria-selected` on triggers.
  - `role="tabpanel"` on content panels, labeled by corresponding trigger id.

---

## 7. Skeleton
- **ARIA & Roles**:
  - Individual skeleton elements are decorative and marked `aria-hidden="true"`.
  - `SkeletonGroup` sets `aria-busy="true"` and `role="status"` with a single, polite visually hidden live announcement ("Loading content...").
  - GPU-composited animations pause under `prefers-reduced-motion: reduce`.
