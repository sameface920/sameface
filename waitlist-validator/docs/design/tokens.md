# Sameface Design Tokens & Theme System

> **SCOPE NOTICE**: These tokens apply **ONLY** to `/newhomepage` and future routes under its route group. The live waitlist page is completely frozen and does not load or evaluate these tokens.

## Architecture & Scoping Rule
- All CSS variables are namespaced with `--sf-`.
- Tokens are defined strictly under `[data-sf-theme]` and `.sf-root` selectors.
- Never define variables on `:root`, `html`, or `body`.
- Imported only in the nested layout (`src/app/newhomepage/layout.tsx`).

## Brand Palette (Raw Values)
| Token | Hex | Role |
|---|---|---|
| `violet` | `#6C4DFF` | Primary brand accent |
| `violetDark` | `#4B33CC` | Dark violet active / borders |
| `yellow` | `#FFC83D` | Energetic accent |
| `pink` | `#FF5C93` | Accent highlight |
| `navy` | `#1F1B3A` | Dark neutral foundation |
| `navySoft` | `#2B2650` | Elevated dark neutral |
| `cream` | `#FFF4D6` | Warm light tint |
| `lavender` | `#B8A9FF` | Soft violet tint |
| `mint` | `#8EF0D0` | Fresh green accent |

## Semantic Color Tokens
| Token Name | Light Value | Dark Value | Purpose |
|---|---|---|---|
| `sf-bg` | `#FFFFFF` | `#0E0C1C` | Main page background |
| `sf-bg-subtle` | `#F7F7FA` | `#141126` | Subtle section alternating background |
| `sf-surface` | `#FFFFFF` | `#1A1633` | Standard card or panel surface |
| `sf-surface-raised` | `#FFFFFF` | `#241F44` | Floating popovers, menus, and elevated cards |
| `sf-surface-sunken` | `#F0EFF7` | `#0A0814` | Recessed inputs, code blocks, or wells |
| `sf-overlay` | `rgba(15, 12, 34, 0.45)` | `rgba(5, 4, 12, 0.75)` | Modal backdrop backdrop-filter scrim |
| `sf-border` | `#E3E1EE` | `#2E2954` | Default border for cards, dividers, and inputs |
| `sf-border-strong` | `#CBC7DF` | `#443E75` | High-contrast border for active elements and headers |
| `sf-text` | `#120E29` | `#F5F4FA` | Primary high-contrast body and heading text |
| `sf-text-muted` | `#5E5983` | `#B8B7CC` | Secondary supporting text, labels, and metadata |
| `sf-text-subtle` | `#8784A8` | `#8784A8` | Tertiary placeholders, helper text, and timestamps |
| `sf-text-inverse` | `#FFFFFF` | `#120E29` | Inverted text for dark/light contrasting containers |
| `sf-text-on-brand` | `#FFFFFF` | `#FFFFFF` | Text on primary violet brand button / badge |
| `sf-text-on-accent` | `#1F1B3A` | `#1F1B3A` | Text on yellow accent badges and highlights |
| `sf-brand` | `#6C4DFF` | `#6C4DFF` | Primary brand violet |
| `sf-brand-hover` | `#5737E6` | `#7F64FF` | Hover state for brand actions |
| `sf-brand-active` | `#4B33CC` | `#5737E6` | Active/pressed state for brand actions |
| `sf-brand-subtle` | `#F3F0FF` | `#251C57` | Subtle background for brand badges and active tabs |
| `sf-accent` | `#FFC83D` | `#FFD364` | Warm yellow brand accent |
| `sf-accent-hover` | `#F5B822` | `#FFE08F` | Hover state for accent controls |
| `sf-accent-subtle` | `#FFF8E7` | `rgba(255, 200, 61, 0.15)` | Subtle background for accent highlights |
| `sf-link` | `#5737E6` | `#A08BFF` | Standard hyperlink color |
| `sf-link-hover` | `#4223CD` | `#BFB0FF` | Hover state for hyperlinks |
| `sf-success` | `#059669` | `#34D399` | Success indicator |
| `sf-success-hover` | `#047857` | `#10B981` | Hover state for success actions |
| `sf-success-subtle` | `#ECFDF5` | `#063A29` | Success background tint |
| `sf-success-text` | `#065F46` | `#6EE7B7` | Success text pair for subtle container |
| `sf-warning` | `#D97706` | `#FBBF24` | Warning indicator |
| `sf-warning-subtle` | `#FFFBEB` | `#3D2702` | Warning background tint |
| `sf-warning-text` | `#92400E` | `#FDE68A` | Warning text pair for subtle container |
| `sf-danger` | `#DC2626` | `#F87171` | Error and danger indicator |
| `sf-danger-subtle` | `#FEF2F2` | `#3E1010` | Danger background tint |
| `sf-danger-text` | `#991B1B` | `#FCA5A5` | Danger text pair for subtle container |
| `sf-info` | `#2563EB` | `#60A5FA` | Informational indicator |
| `sf-info-subtle` | `#EFF6FF` | `#112752` | Info background tint |
| `sf-info-text` | `#1E40AF` | `#93C5FD` | Info text pair for subtle container |
| `sf-focus-ring` | `#6C4DFF` | `#A08BFF` | Accessible focus ring highlight |
| `sf-selection` | `rgba(108, 77, 255, 0.20)` | `rgba(142, 117, 255, 0.35)` | Text selection highlight |
| `sf-scrollbar` | `#CBC7DF` | `#373161` | Custom scrollbar thumb color |
| `sf-status-draft-bg` | `#F1F0F7` | `#252147` | Draft job status background |
| `sf-status-draft-text` | `#433E67` | `#DCDCE7` | Draft job status text |
| `sf-status-queued-bg` | `#EFF6FF` | `#13264E` | Queued job status background |
| `sf-status-queued-text` | `#1D4ED8` | `#93C5FD` | Queued job status text |
| `sf-status-rendering-bg` | `#F5F3FF` | `#2A1B5E` | Rendering job status background |
| `sf-status-rendering-text` | `#6D28D9` | `#C4B5FD` | Rendering job status text |
| `sf-status-ready-bg` | `#ECFDF5` | `#063D2B` | Ready/Completed job status background |
| `sf-status-ready-text` | `#047857` | `#6EE7B7` | Ready/Completed job status text |
| `sf-status-failed-bg` | `#FEF2F2` | `#3D1111` | Failed job status background |
| `sf-status-failed-text` | `#B91C1C` | `#FCA5A5` | Failed job status text |

## Accessibility & WCAG Contrast Rules
All foreground and background color pairs must meet **WCAG 2.1 AA** requirements:
- Normal text: >= 4.5:1 ratio in both light and dark themes.
- Large text & UI controls: >= 3.0:1 ratio.
- Verified automatically in CI via `vitest run tests/tokens/contrast.test.ts`.

### Contrast Pairs Tested
| Pair Name | Foreground | Background | Minimum Ratio |
|---|---|---|---|
| Primary Body Text on Background | `sf-text` | `sf-bg` | 4.5:1 |
| Primary Body Text on Surface | `sf-text` | `sf-surface` | 4.5:1 |
| Secondary Muted Text on Background | `sf-text-muted` | `sf-bg` | 4.5:1 |
| Secondary Muted Text on Surface | `sf-text-muted` | `sf-surface` | 4.5:1 |
| Brand Button Text on Brand | `sf-text-on-brand` | `sf-brand` | 4.5:1 |
| Accent Highlight Text on Accent | `sf-text-on-accent` | `sf-accent` | 4.5:1 |
| Hyperlink on Background | `sf-link` | `sf-bg` | 4.5:1 |
| Success Text on Subtle BG | `sf-success-text` | `sf-success-subtle` | 4.5:1 |
| Warning Text on Subtle BG | `sf-warning-text` | `sf-warning-subtle` | 4.5:1 |
| Danger Text on Subtle BG | `sf-danger-text` | `sf-danger-subtle` | 4.5:1 |
| Info Text on Subtle BG | `sf-info-text` | `sf-info-subtle` | 4.5:1 |
| Draft Job Status Chip | `sf-status-draft-text` | `sf-status-draft-bg` | 4.5:1 |
| Queued Job Status Chip | `sf-status-queued-text` | `sf-status-queued-bg` | 4.5:1 |
| Rendering Job Status Chip | `sf-status-rendering-text` | `sf-status-rendering-bg` | 4.5:1 |
| Ready Job Status Chip | `sf-status-ready-text` | `sf-status-ready-bg` | 4.5:1 |
| Failed Job Status Chip | `sf-status-failed-text` | `sf-status-failed-bg` | 4.5:1 |

## Usage Examples

### In Tailwind Classes
```tsx
<div className="bg-sf-surface text-sf-text border border-sf-border rounded-sf-lg shadow-sf-md p-6">
  <h2 className="text-sf-brand font-sf-heading text-2xl font-bold">Cartoon Series</h2>
  <p className="text-sf-text-muted mt-2">Consistent faces across episodes.</p>
  <button className="mt-4 px-4 py-2 bg-sf-brand text-sf-text-on-brand rounded-sf-md hover:bg-sf-brand-hover">
    Generate Now
  </button>
</div>
```

### In Plain CSS
```css
.my-card {
  background: var(--sf-color-surface);
  color: var(--sf-color-text);
  border: 1px solid var(--sf-color-border);
  border-radius: var(--sf-radius-lg);
  box-shadow: var(--sf-shadow-md);
}
```

## How Dark Mode Works
1. The `SfThemeScope` component wraps routes and sets `data-sf-theme="light" | "dark" | "system"`.
2. When set to `"system"`, CSS media query `@media (prefers-color-scheme: dark)` applies dark tokens automatically, with **zero JavaScript** required.
3. The user toggle (`SfThemeToggle`) persists choices to `localStorage` and a 1-year `SameSite=Lax` cookie `sf-theme`.
4. A tiny inline script at the top of `SfThemeScope` reads the preference synchronously before paint to prevent any theme flash.

## How to Roll Tokens Out to the Rest of the Site Later
> **IMPORTANT**: Rolling out tokens to other pages requires an explicit business decision, lawyer review, and a **new baseline snapshot** for each targeted page. Never unilaterally apply the token scope to existing live pages without following the Phase 0 baseline procedure.
