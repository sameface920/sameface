import { describe, it, expect } from "vitest";
import {
  SEMANTIC_COLORS,
  CONTRAST_PAIRS,
} from "../../../tokens/source";
import { calculateContrastRatio } from "../../../tokens/contrast";

/**
 * src/tokens/__tests__/contrast.test.ts
 *
 * Automated WCAG 2.1 Contrast Testing for Sameface Design Tokens.
 * Ensures every declared foreground and background pairing achieves
 * >= 4.5:1 (normal text) or >= 3.0:1 (large text / UI components)
 * in BOTH light and dark themes.
 */

describe("WCAG 2.1 Color Contrast Compliance", () => {
  describe("Light Theme Contrast Pairs", () => {
    CONTRAST_PAIRS.forEach((pair) => {
      it(`[Light] ${pair.name} (${pair.fgToken} on ${pair.bgToken}) meets >= ${pair.minRatio}:1`, () => {
        const fg = SEMANTIC_COLORS[pair.fgToken]?.light;
        const bg = SEMANTIC_COLORS[pair.bgToken]?.light;
        expect(fg, `Missing token ${pair.fgToken}`).toBeDefined();
        expect(bg, `Missing token ${pair.bgToken}`).toBeDefined();

        const ratio = calculateContrastRatio(fg, bg);
        expect(
          ratio,
          `Failed contrast: ${pair.name} (${pair.fgToken}=${fg} on ${pair.bgToken}=${bg}) is ${ratio}:1, required >= ${pair.minRatio}:1`
        ).toBeGreaterThanOrEqual(pair.minRatio);
      });
    });
  });

  describe("Dark Theme Contrast Pairs", () => {
    CONTRAST_PAIRS.forEach((pair) => {
      it(`[Dark] ${pair.name} (${pair.fgToken} on ${pair.bgToken}) meets >= ${pair.minRatio}:1`, () => {
        const fg = SEMANTIC_COLORS[pair.fgToken]?.dark;
        const bg = SEMANTIC_COLORS[pair.bgToken]?.dark;
        expect(fg, `Missing token ${pair.fgToken}`).toBeDefined();
        expect(bg, `Missing token ${pair.bgToken}`).toBeDefined();

        const ratio = calculateContrastRatio(fg, bg);
        expect(
          ratio,
          `Failed contrast: ${pair.name} (${pair.fgToken}=${fg} on ${pair.bgToken}=${bg}) is ${ratio}:1, required >= ${pair.minRatio}:1`
        ).toBeGreaterThanOrEqual(pair.minRatio);
      });
    });
  });
});
