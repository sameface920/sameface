/**
 * tokens/source.ts
 *
 * Single Source of Truth for Sameface Design Tokens.
 * Typed, deterministic, and strictly scoped to [data-sf-theme] / .sf-root.
 */

export interface TokenValue {
  light: string;
  dark: string;
  description?: string;
}

export interface ContrastPair {
  name: string;
  fgToken: string;
  bgToken: string;
  minRatio: number; // 4.5 for normal text, 3.0 for large text / UI
  isLargeText?: boolean;
}

// ── Raw Brand Palette (Never used directly in UI components) ──
export const RAW_BRAND_PALETTE = {
  // Primary brand anchors
  violet: "#6C4DFF",
  violetDark: "#4B33CC",
  yellow: "#FFC83D",
  pink: "#FF5C93",
  navy: "#1F1B3A",
  navySoft: "#2B2650",
  cream: "#FFF4D6",
  lavender: "#B8A9FF",
  mint: "#8EF0D0",

  // Violet tint and shade scale (50-950)
  violetScale: {
    50: "#F3F0FF",
    100: "#E8E2FF",
    200: "#D4C7FF",
    300: "#B8A9FF",
    400: "#8E75FF",
    500: "#6C4DFF",
    600: "#5737E6",
    700: "#4B33CC",
    800: "#3924A3",
    900: "#2A1A7A",
    950: "#180D4F",
  },

  // Navy-derived neutral scale (50-950)
  navyNeutralScale: {
    50: "#F7F7FA",
    100: "#EFEFF5",
    200: "#DCDCE7",
    300: "#B8B7CC",
    400: "#8784A8",
    500: "#5E5983",
    600: "#433E67",
    700: "#2B2650",
    800: "#1F1B3A",
    900: "#141126",
    950: "#0A0814",
  },
} as const;

// ── Semantic Color Tokens (Light and Dark pairs) ──
export const SEMANTIC_COLORS: Record<string, TokenValue> = {
  // Canvas & Backgrounds
  bg: {
    light: "#FFFFFF",
    dark: "#0E0C1C", // Navy-based, not pitch black
    description: "Main page background",
  },
  "bg-subtle": {
    light: "#F7F7FA",
    dark: "#141126",
    description: "Subtle section alternating background",
  },
  surface: {
    light: "#FFFFFF",
    dark: "#1A1633", // Elevated surfaces get progressively lighter in dark mode
    description: "Standard card or panel surface",
  },
  "surface-raised": {
    light: "#FFFFFF",
    dark: "#241F44",
    description: "Floating popovers, menus, and elevated cards",
  },
  "surface-sunken": {
    light: "#F0EFF7",
    dark: "#0A0814",
    description: "Recessed inputs, code blocks, or wells",
  },
  overlay: {
    light: "rgba(15, 12, 34, 0.45)",
    dark: "rgba(5, 4, 12, 0.75)",
    description: "Modal backdrop backdrop-filter scrim",
  },

  // Borders
  border: {
    light: "#E3E1EE",
    dark: "#2E2954",
    description: "Default border for cards, dividers, and inputs",
  },
  "border-strong": {
    light: "#CBC7DF",
    dark: "#443E75",
    description: "High-contrast border for active elements and headers",
  },

  // Text
  text: {
    light: "#120E29",
    dark: "#F5F4FA",
    description: "Primary high-contrast body and heading text",
  },
  "text-muted": {
    light: "#5E5983",
    dark: "#B8B7CC",
    description: "Secondary supporting text, labels, and metadata",
  },
  "text-subtle": {
    light: "#8784A8",
    dark: "#8784A8",
    description: "Tertiary placeholders, helper text, and timestamps",
  },
  "text-inverse": {
    light: "#FFFFFF",
    dark: "#120E29",
    description: "Inverted text for dark/light contrasting containers",
  },
  "text-on-brand": {
    light: "#FFFFFF",
    dark: "#FFFFFF",
    description: "Text on primary violet brand button / badge",
  },
  "text-on-accent": {
    light: "#1F1B3A", // Navy text on yellow accent ensures 8.5:1 WCAG AAA contrast
    dark: "#1F1B3A",
    description: "Text on yellow accent badges and highlights",
  },

  // Brand Actions
  brand: {
    light: "#6C4DFF",
    dark: "#6C4DFF", // Maintained for >= 5.1:1 contrast with white text in dark mode
    description: "Primary brand violet",
  },
  "brand-hover": {
    light: "#5737E6",
    dark: "#7F64FF",
    description: "Hover state for brand actions",
  },
  "brand-active": {
    light: "#4B33CC",
    dark: "#5737E6",
    description: "Active/pressed state for brand actions",
  },
  "brand-subtle": {
    light: "#F3F0FF",
    dark: "#251C57",
    description: "Subtle background for brand badges and active tabs",
  },

  // Accent Highlights
  accent: {
    light: "#FFC83D",
    dark: "#FFD364",
    description: "Warm yellow brand accent",
  },
  "accent-hover": {
    light: "#F5B822",
    dark: "#FFE08F",
    description: "Hover state for accent controls",
  },
  "accent-subtle": {
    light: "#FFF8E7",
    dark: "rgba(255, 200, 61, 0.15)",
    description: "Subtle background for accent highlights",
  },

  // Links
  link: {
    light: "#5737E6",
    dark: "#A08BFF",
    description: "Standard hyperlink color",
  },
  "link-hover": {
    light: "#4223CD",
    dark: "#BFB0FF",
    description: "Hover state for hyperlinks",
  },

  // Functional Status Feedback
  success: {
    light: "#059669",
    dark: "#34D399",
    description: "Success indicator",
  },
  "success-hover": {
    light: "#047857",
    dark: "#10B981",
    description: "Hover state for success actions",
  },
  "success-subtle": {
    light: "#ECFDF5",
    dark: "#063A29",
    description: "Success background tint",
  },
  "success-text": {
    light: "#065F46",
    dark: "#6EE7B7",
    description: "Success text pair for subtle container",
  },

  warning: {
    light: "#D97706",
    dark: "#FBBF24",
    description: "Warning indicator",
  },
  "warning-subtle": {
    light: "#FFFBEB",
    dark: "#3D2702",
    description: "Warning background tint",
  },
  "warning-text": {
    light: "#92400E",
    dark: "#FDE68A",
    description: "Warning text pair for subtle container",
  },

  danger: {
    light: "#DC2626",
    dark: "#F87171",
    description: "Error and danger indicator",
  },
  "danger-subtle": {
    light: "#FEF2F2",
    dark: "#3E1010",
    description: "Danger background tint",
  },
  "danger-text": {
    light: "#991B1B",
    dark: "#FCA5A5",
    description: "Danger text pair for subtle container",
  },

  info: {
    light: "#2563EB",
    dark: "#60A5FA",
    description: "Informational indicator",
  },
  "info-subtle": {
    light: "#EFF6FF",
    dark: "#112752",
    description: "Info background tint",
  },
  "info-text": {
    light: "#1E40AF",
    dark: "#93C5FD",
    description: "Info text pair for subtle container",
  },

  // UI Utilities
  "focus-ring": {
    light: "#6C4DFF",
    dark: "#A08BFF",
    description: "Accessible focus ring highlight",
  },
  selection: {
    light: "rgba(108, 77, 255, 0.20)",
    dark: "rgba(142, 117, 255, 0.35)",
    description: "Text selection highlight",
  },
  scrollbar: {
    light: "#CBC7DF",
    dark: "#373161",
    description: "Custom scrollbar thumb color",
  },

  // Job Status Chips (background and foreground pairs)
  "status-draft-bg": {
    light: "#F1F0F7",
    dark: "#252147",
    description: "Draft job status background",
  },
  "status-draft-text": {
    light: "#433E67",
    dark: "#DCDCE7",
    description: "Draft job status text",
  },
  "status-queued-bg": {
    light: "#EFF6FF",
    dark: "#13264E",
    description: "Queued job status background",
  },
  "status-queued-text": {
    light: "#1D4ED8",
    dark: "#93C5FD",
    description: "Queued job status text",
  },
  "status-rendering-bg": {
    light: "#F5F3FF",
    dark: "#2A1B5E",
    description: "Rendering job status background",
  },
  "status-rendering-text": {
    light: "#6D28D9",
    dark: "#C4B5FD",
    description: "Rendering job status text",
  },
  "status-ready-bg": {
    light: "#ECFDF5",
    dark: "#063D2B",
    description: "Ready/Completed job status background",
  },
  "status-ready-text": {
    light: "#047857",
    dark: "#6EE7B7",
    description: "Ready/Completed job status text",
  },
  "status-failed-bg": {
    light: "#FEF2F2",
    dark: "#3D1111",
    description: "Failed job status background",
  },
  "status-failed-text": {
    light: "#B91C1C",
    dark: "#FCA5A5",
    description: "Failed job status text",
  },
};

// ── Typography Tokens ──
export const TYPOGRAPHY = {
  fontFamilies: {
    heading: 'var(--sf-font-fredoka), Fredoka, system-ui, -apple-system, sans-serif',
    body: 'var(--sf-font-nunito), Nunito, system-ui, -apple-system, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
  },
  fontSizes: {
    display: "clamp(2.5rem, 5vw + 1rem, 4.5rem)",
    h1: "clamp(2rem, 3.5vw + 0.8rem, 3.25rem)",
    h2: "clamp(1.625rem, 2.5vw + 0.6rem, 2.375rem)",
    h3: "clamp(1.375rem, 1.8vw + 0.5rem, 1.875rem)",
    h4: "clamp(1.15rem, 1.2vw + 0.4rem, 1.45rem)",
    h5: "clamp(1rem, 0.8vw + 0.35rem, 1.2rem)",
    h6: "clamp(0.875rem, 0.5vw + 0.35rem, 1rem)",
    "body-lg": "clamp(1.125rem, 0.5vw + 0.95rem, 1.25rem)",
    body: "1rem",
    small: "0.875rem",
    caption: "0.75rem",
  },
  lineHeights: {
    tight: "1.1",
    snug: "1.25",
    normal: "1.5",
    relaxed: "1.65",
  },
  fontWeights: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
    black: "800",
  },
  letterSpacings: {
    tighter: "-0.035em",
    tight: "-0.02em",
    normal: "0em",
    wide: "0.025em",
    wider: "0.05em",
  },
};

// ── Spacing Tokens (4px base scale) ──
export const SPACING: Record<string, string> = {
  0: "0px",
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
  16: "64px",
  20: "80px",
  24: "96px",
};

// ── Radii Tokens ──
export const RADII: Record<string, string> = {
  none: "0px",
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "24px",
  pill: "9999px",
};

// ── Border Widths ──
export const BORDER_WIDTHS: Record<string, string> = {
  1: "1px",
  2: "2px",
  4: "4px",
};

// ── Elevation Shadows (Tuned light vs dark) ──
export const ELEVATION_SHADOWS: Record<string, TokenValue> = {
  sm: {
    light: "0 1px 2px 0 rgba(16, 12, 38, 0.05)",
    dark: "0 1px 2px 0 rgba(0, 0, 0, 0.45)",
    description: "Subtle card or button elevation",
  },
  md: {
    light: "0 4px 6px -1px rgba(16, 12, 38, 0.08), 0 2px 4px -2px rgba(16, 12, 38, 0.06)",
    dark: "0 4px 8px -1px rgba(0, 0, 0, 0.55), 0 2px 4px -2px rgba(0, 0, 0, 0.40)",
    description: "Default card elevation",
  },
  lg: {
    light: "0 10px 15px -3px rgba(16, 12, 38, 0.10), 0 4px 6px -4px rgba(16, 12, 38, 0.06)",
    dark: "0 12px 20px -3px rgba(0, 0, 0, 0.65), 0 4px 6px -4px rgba(0, 0, 0, 0.45)",
    description: "Dropdown and popover elevation",
  },
  xl: {
    light: "0 20px 25px -5px rgba(16, 12, 38, 0.12), 0 8px 10px -6px rgba(16, 12, 38, 0.06)",
    dark: "0 24px 35px -5px rgba(0, 0, 0, 0.75), 0 10px 12px -6px rgba(0, 0, 0, 0.50)",
    description: "Modal dialog and hero mockups elevation",
  },
  glow: {
    light: "0 0 24px rgba(108, 77, 255, 0.25)",
    dark: "0 0 28px rgba(142, 117, 255, 0.35)",
    description: "Luminescent brand glow",
  },
};

// ── Z-Index Scale ──
export const Z_INDEX: Record<string, string> = {
  base: "0",
  sticky: "10",
  dropdown: "50",
  modal: "100",
  toast: "200",
  tooltip: "300",
};

// ── Motion Tokens ──
export const MOTION = {
  durations: {
    fast: "120ms",
    normal: "200ms",
    slow: "320ms",
  },
  easings: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    bounce: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  },
};

// ── Layout Containers & Breakpoints (reusing project standards) ──
export const CONTAINERS = {
  xl: "576px",
  "3xl": "768px",
  "5xl": "1024px",
  "6xl": "1152px",
  "7xl": "1280px",
};

// ── WCAG Contrast Pairs to Enforce ──
export const CONTRAST_PAIRS: ContrastPair[] = [
  // Primary readable text pairs
  { name: "Primary Body Text on Background", fgToken: "text", bgToken: "bg", minRatio: 4.5 },
  { name: "Primary Body Text on Surface", fgToken: "text", bgToken: "surface", minRatio: 4.5 },
  { name: "Secondary Muted Text on Background", fgToken: "text-muted", bgToken: "bg", minRatio: 4.5 },
  { name: "Secondary Muted Text on Surface", fgToken: "text-muted", bgToken: "surface", minRatio: 4.5 },
  { name: "Brand Button Text on Brand", fgToken: "text-on-brand", bgToken: "brand", minRatio: 4.5 },
  { name: "Accent Highlight Text on Accent", fgToken: "text-on-accent", bgToken: "accent", minRatio: 4.5 },
  { name: "Hyperlink on Background", fgToken: "link", bgToken: "bg", minRatio: 4.5 },

  // Status feedback chips
  { name: "Success Text on Subtle BG", fgToken: "success-text", bgToken: "success-subtle", minRatio: 4.5 },
  { name: "Warning Text on Subtle BG", fgToken: "warning-text", bgToken: "warning-subtle", minRatio: 4.5 },
  { name: "Danger Text on Subtle BG", fgToken: "danger-text", bgToken: "danger-subtle", minRatio: 4.5 },
  { name: "Info Text on Subtle BG", fgToken: "info-text", bgToken: "info-subtle", minRatio: 4.5 },

  // Job status chips
  { name: "Draft Job Status Chip", fgToken: "status-draft-text", bgToken: "status-draft-bg", minRatio: 4.5 },
  { name: "Queued Job Status Chip", fgToken: "status-queued-text", bgToken: "status-queued-bg", minRatio: 4.5 },
  { name: "Rendering Job Status Chip", fgToken: "status-rendering-text", bgToken: "status-rendering-bg", minRatio: 4.5 },
  { name: "Ready Job Status Chip", fgToken: "status-ready-text", bgToken: "status-ready-bg", minRatio: 4.5 },
  { name: "Failed Job Status Chip", fgToken: "status-failed-text", bgToken: "status-failed-bg", minRatio: 4.5 },
];
