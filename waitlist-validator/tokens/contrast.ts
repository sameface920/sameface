/**
 * tokens/contrast.ts
 *
 * Mathematical WCAG 2.1 Color Contrast utility functions.
 * Pure TypeScript, zero external dependencies.
 */

export function hexToRgb(hex: string): [number, number, number] {
  const cleanHex = hex.replace("#", "").trim();
  if (cleanHex.length === 3) {
    return [
      parseInt(cleanHex[0] + cleanHex[0], 16),
      parseInt(cleanHex[1] + cleanHex[1], 16),
      parseInt(cleanHex[2] + cleanHex[2], 16),
    ];
  }
  return [
    parseInt(cleanHex.slice(0, 2), 16),
    parseInt(cleanHex.slice(2, 4), 16),
    parseInt(cleanHex.slice(4, 6), 16),
  ];
}

export function parseColor(
  colorStr: string,
  bgFallback: [number, number, number] = [255, 255, 255]
): [number, number, number] {
  if (colorStr.startsWith("#")) {
    return hexToRgb(colorStr);
  }
  if (colorStr.startsWith("rgba")) {
    const match = colorStr.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/);
    if (match) {
      const r = parseInt(match[1], 10);
      const g = parseInt(match[2], 10);
      const b = parseInt(match[3], 10);
      const a = parseFloat(match[4]);
      return [
        Math.round(r * a + bgFallback[0] * (1 - a)),
        Math.round(g * a + bgFallback[1] * (1 - a)),
        Math.round(b * a + bgFallback[2] * (1 - a)),
      ];
    }
  }
  return hexToRgb("#FFFFFF");
}

export function getRelativeLuminance(rgb: [number, number, number]): number {
  const srgb = rgb.map((val) => {
    const c = val / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0] + 0.7152 * srgb[1] + 0.0722 * srgb[2];
}

export function calculateContrastRatio(fgStr: string, bgStr: string): number {
  const bgRgb = parseColor(bgStr);
  const fgRgb = parseColor(fgStr, bgRgb);
  const l1 = getRelativeLuminance(fgRgb);
  const l2 = getRelativeLuminance(bgRgb);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
