# Button Primitive (`@/components/sf-ui/button`)

Enterprise-grade, accessible, server-component compatible button primitive styled with CSS Modules and `--sf-*` design tokens.

## Features
- **Variants**: `primary`, `secondary`, `outline`, `ghost`, `danger`, `link`.
- **Sizes**: `sm` (32px), `md` (40px), `lg` (48px).
- **Subcomponents**: `Button`, `IconButton`, `ButtonGroup`.
- **Server Component Safe**: Pure CSS/JSX without `'use client'` overhead.
- **RTL & Touch-first**: Logical properties and 44px minimum touch targets on coarse pointer devices.
- **Accessible State Handling**: `aria-busy` and non-shifting width during loading, focus preservation.

---

## When to Use & When Not to Use
- **Use When**: Triggering user actions, submitting forms, opening dialogs, navigating (with `asChild` as a Next.js `Link`).
- **Do Not Use**:
  - Do not use `Button` for inline textual links inside paragraphs—use standard text links.
  - Do not omit an accessible name on `IconButton`; TypeScript strictly forbids rendering `IconButton` without `aria-label` or `aria-labelledby`.

---

## Props Reference

### `Button`
| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `'primary' \| 'secondary' \| 'outline' \| 'ghost' \| 'danger' \| 'link'` | `'primary'` | Visual style variant |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Height and padding dimension |
| `leadingIcon` | `ReactNode` | — | Decorative icon placed before the text |
| `trailingIcon` | `ReactNode` | — | Decorative icon placed after the text |
| `loading` | `boolean` | `false` | Sets `aria-busy`, shows spinner, maintains dimensions, prevents duplicate submits |
| `loadingText` | `string` | — | Optional text displayed alongside spinner |
| `disabledReason` | `string` | — | Soft-disables button with `aria-disabled` and title tooltip |
| `fullWidth` | `boolean` | `false` | Expands button to 100% inline-size |
| `asChild` | `boolean` | `false` | Merges props onto child element using Radix Slot |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | Safe default prevents accidental form submissions |

### `IconButton`
Extends `Button` props, requiring either `aria-label` or `aria-labelledby`, and takes an `icon: ReactNode`.

### `ButtonGroup`
| Prop | Type | Description |
|---|---|---|
| `label` | `string` (Required) | Accessible name for `role="group"` |

---

## Keyboard & Accessibility
- **Keys**: `Enter`, `Space` activates the button.
- **Loading**: Sets `aria-busy="true"`. Focus is maintained without layout shift.
- **Forced Colors**: High contrast system borders (`ButtonText`, `Highlight`) rendered automatically.
- **Reduced Motion**: All transitions disabled under `prefers-reduced-motion: reduce`.
