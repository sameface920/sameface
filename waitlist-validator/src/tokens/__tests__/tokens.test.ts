import { describe, it, expect } from "vitest";
import {
  SEMANTIC_COLORS,
  ELEVATION_SHADOWS,
  TYPOGRAPHY,
  SPACING,
  RADII,
  RAW_BRAND_PALETTE,
} from "../../../tokens/source";
import { buildTokens } from "../../../scripts/build-tokens";
import fs from "fs";
import path from "path";

/**
 * src/tokens/__tests__/tokens.test.ts
 *
 * Verifies completeness, determinism, and integrity of design tokens.
 */

describe("Design Tokens Integrity & Completeness", () => {
  it("every semantic color token has both a valid light and dark value", () => {
    for (const [name, token] of Object.entries(SEMANTIC_COLORS)) {
      expect(token.light, `Token '${name}' light value must be defined`).toBeDefined();
      expect(token.dark, `Token '${name}' dark value must be defined`).toBeDefined();
      expect(typeof token.light).toBe("string");
      expect(typeof token.dark).toBe("string");
      expect(token.light.length).toBeGreaterThan(0);
      expect(token.dark.length).toBeGreaterThan(0);
    }
  });

  it("every elevation shadow has both a valid light and dark value", () => {
    for (const [name, token] of Object.entries(ELEVATION_SHADOWS)) {
      expect(token.light, `Shadow '${name}' light value must be defined`).toBeDefined();
      expect(token.dark, `Shadow '${name}' dark value must be defined`).toBeDefined();
      expect(typeof token.light).toBe("string");
      expect(typeof token.dark).toBe("string");
    }
  });

  it("required semantic token names are all present", () => {
    const requiredNames = [
      "bg", "bg-subtle", "surface", "surface-raised", "surface-sunken", "overlay",
      "border", "border-strong", "text", "text-muted", "text-subtle", "text-inverse",
      "text-on-brand", "text-on-accent", "brand", "brand-hover", "brand-active", "brand-subtle",
      "accent", "accent-hover", "link", "link-hover", "success", "success-subtle", "success-text",
      "warning", "warning-subtle", "warning-text", "danger", "danger-subtle", "danger-text",
      "info", "info-subtle", "info-text", "focus-ring", "selection", "scrollbar",
      "status-draft-bg", "status-draft-text", "status-queued-bg", "status-queued-text",
      "status-rendering-bg", "status-rendering-text", "status-ready-bg", "status-ready-text",
      "status-failed-bg", "status-failed-text",
    ];

    for (const name of requiredNames) {
      expect(SEMANTIC_COLORS[name], `Expected required token '${name}' to exist`).toBeDefined();
    }
  });

  it("typography tokens specify heading, body, and monospace stacks", () => {
    expect(TYPOGRAPHY.fontFamilies.heading).toContain("Fredoka");
    expect(TYPOGRAPHY.fontFamilies.body).toContain("Nunito");
    expect(TYPOGRAPHY.fontFamilies.mono).toContain("monospace");
  });

  it("fluid font sizes use clamp() functions for responsive scaling", () => {
    const fluidKeys = ["display", "h1", "h2", "h3", "h4", "h5", "h6", "body-lg"];
    for (const key of fluidKeys) {
      const size = (TYPOGRAPHY.fontSizes as Record<string, string>)[key];
      expect(size, `Font size '${key}' should use clamp()`).toContain("clamp(");
    }
  });

  it("brand palette raw values contain required foundation colors", () => {
    expect(RAW_BRAND_PALETTE.violet).toBe("#6C4DFF");
    expect(RAW_BRAND_PALETTE.violetDark).toBe("#4B33CC");
    expect(RAW_BRAND_PALETTE.yellow).toBe("#FFC83D");
    expect(RAW_BRAND_PALETTE.pink).toBe("#FF5C93");
    expect(RAW_BRAND_PALETTE.navy).toBe("#1F1B3A");
    expect(RAW_BRAND_PALETTE.navySoft).toBe("#2B2650");
    expect(RAW_BRAND_PALETTE.cream).toBe("#FFF4D6");
    expect(RAW_BRAND_PALETTE.lavender).toBe("#B8A9FF");
    expect(RAW_BRAND_PALETTE.mint).toBe("#8EF0D0");
  });

  it("generator output is deterministic", () => {
    const cssPath = path.join(process.cwd(), "styles", "sf-tokens.css");
    const initialContent = fs.readFileSync(cssPath, "utf8");

    // Re-run builder
    buildTokens(false);
    const newContent = fs.readFileSync(cssPath, "utf8");

    expect(newContent).toBe(initialContent);
  });
});
