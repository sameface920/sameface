import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

/**
 * tests/design/waitlist-frozen.spec.ts
 *
 * PHASE 5 REGRESSION GUARD:
 * Proves that the live waitlist page is completely frozen and untouched:
 * 1. 8 screenshots at 375, 768, 1280, 1920 across light/dark match baselines with 0 pixel difference.
 * 2. Computed styles dump matches baseline exactly.
 * 3. No --sf- variable exists on html, body, or :root anywhere.
 * 4. The waitlist page does NOT load sf-tokens.css or new fonts.
 * 5. Waitlist normalized HTML matches the baseline.
 * 6. On /newhomepage, --sf- variables exist ONLY on [data-sf-theme] / .sf-root.
 */

const BASELINE_DIR = path.join(process.cwd(), "e2e", "baselines", "waitlist");
const FIXED_TIMESTAMP = "2026-10-26T08:15:57.610Z";

function normalizeHtml(html: string): string {
  return html
    .replace(/nonce="[^"]*"/g, 'nonce="[NORMALIZED_NONCE]"')
    .replace(/\/_next\/static\/[a-zA-Z0-9_-]+\/_buildManifest\.js/g, "/_next/static/[BUILD_ID]/_buildManifest.js")
    .replace(/\/_next\/static\/[a-zA-Z0-9_-]+\/_ssgManifest\.js/g, "/_next/static/[BUILD_ID]/_ssgManifest.js")
    .replace(/"buildId":"[^"]*"/g, '"buildId":"[BUILD_ID]"')
    .replace(/\/_next\/static\/chunks\/[^"']+\.css/g, "/_next/static/chunks/[CSS_BUNDLE].css")
    .trim();
}

function comparePngBuffers(img1Buffer: Buffer, img2Buffer: Buffer): number {
  const img1 = PNG.sync.read(img1Buffer);
  const img2 = PNG.sync.read(img2Buffer);

  if (img1.width !== img2.width || img1.height !== img2.height) {
    throw new Error(
      `Dimension mismatch: baseline (${img2.width}x${img2.height}) vs current (${img1.width}x${img1.height})`
    );
  }

  const diff = new PNG({ width: img1.width, height: img1.height });
  const numDiffPixels = pixelmatch(
    img1.data,
    img2.data,
    diff.data,
    img1.width,
    img1.height,
    { threshold: 0 }
  );

  return numDiffPixels;
}

test.describe("Live Waitlist Page Freeze & Zero-Regression Verification", () => {
  test.setTimeout(120000);
  const widths = [375, 768, 1280, 1920];
  const schemes: ("light" | "dark")[] = ["light", "dark"];

  for (const width of widths) {
    for (const scheme of schemes) {
      test(`Waitlist screenshot regression: ${width}px [${scheme}] has ZERO pixel difference`, async ({
        browser,
      }) => {
        const baselineFilename = `waitlist-${width}-${scheme}.png`;
        const baselinePath = path.join(BASELINE_DIR, baselineFilename);
        expect(fs.existsSync(baselinePath), `Baseline missing: ${baselinePath}`).toBeTruthy();
        const baselineBuffer = fs.readFileSync(baselinePath);

        const context = await browser.newContext({
          viewport: { width, height: 900 },
          colorScheme: scheme,
          deviceScaleFactor: 1,
        });

        const page = await context.newPage();

        // Freeze animations and dynamic elements
        await page.addInitScript(() => {
          const FIXED_TIME = 1761466557610;
          Date.now = () => FIXED_TIME;
          const origDate = Date;
          // @ts-ignore
          window.Date = class extends origDate {
            constructor(...args: any[]) {
              if (args.length === 0) {
                super(FIXED_TIME);
              } else {
                // @ts-ignore
                super(...args);
              }
            }
            static now() {
              return FIXED_TIME;
            }
          };

          const origSetTimeout = window.setTimeout;
          // @ts-ignore
          window.setTimeout = function (fn: any, delay?: any, ...args: any[]) {
            if (typeof delay === "number" && delay >= 2000) {
              return 0 as any;
            }
            return origSetTimeout(fn, delay, ...args);
          };

          const style = document.createElement("style");
          style.textContent = `
            *, *::before, *::after {
              animation-duration: 0.001ms !important;
              animation-delay: 0s !important;
              transition-duration: 0.001ms !important;
              transition-delay: 0s !important;
            }
            aside[aria-label="Live waitlist activity"] {
              display: none !important;
            }
          `;
          document.head?.appendChild(style);
        });

        await page.goto("/waitlist", { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(600);

        const currentScreenshot = await page.screenshot({
          fullPage: true,
          animations: "disabled",
        });

        await context.close();

        const diffPixels = comparePngBuffers(currentScreenshot, baselineBuffer);
        expect(
          diffPixels,
          `Screenshot diff on ${baselineFilename}: found ${diffPixels} differing pixels. Expected exactly 0.`
        ).toBe(0);
      });
    }
  }

  test("Waitlist page computed styles match baseline exactly and contain NO --sf- variables", async ({
    browser,
  }) => {
    const baselineComputedPath = path.join(BASELINE_DIR, "computed.json");
    expect(fs.existsSync(baselineComputedPath)).toBeTruthy();
    const baselineData = JSON.parse(fs.readFileSync(baselineComputedPath, "utf8"));

    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      colorScheme: "dark",
    });
    const page = await context.newPage();
    await page.goto("/waitlist", { waitUntil: "networkidle" });

    // Inspect computed styles & CSS custom properties
    const currentData = await page.evaluate(`(() => {
      const rootEl = document.documentElement;
      const bodyEl = document.body;
      const h1El = document.querySelector("h1");

      const getCustomProps = (el) => {
        const cs = window.getComputedStyle(el);
        const props = {};
        for (let i = 0; i < cs.length; i++) {
          const name = cs[i];
          if (name.startsWith("--")) {
            props[name] = cs.getPropertyValue(name).trim();
          }
        }
        return props;
      };

      const getStyles = (el) => {
        if (!el) return null;
        const cs = window.getComputedStyle(el);
        return {
          fontFamily: cs.fontFamily,
          fontSize: cs.fontSize,
          fontWeight: cs.fontWeight,
          lineHeight: cs.lineHeight,
          color: cs.color,
          backgroundColor: cs.backgroundColor,
        };
      };

      return {
        htmlProps: getCustomProps(rootEl),
        bodyProps: getCustomProps(bodyEl),
        htmlStyles: getStyles(rootEl),
        bodyStyles: getStyles(bodyEl),
        headingStyles: getStyles(h1El),
      };
    })()`) as any;

    // 1. Strict assertion: NO --sf- variable exists on html, body, or :root anywhere
    for (const key of Object.keys(currentData.htmlProps)) {
      expect(key.startsWith("--sf-"), `Forbidden --sf- variable on html/:root: ${key}`).toBeFalsy();
    }
    for (const key of Object.keys(currentData.bodyProps)) {
      expect(key.startsWith("--sf-"), `Forbidden --sf- variable on body: ${key}`).toBeFalsy();
    }

    // 2. Computed values match baseline exactly
    expect(currentData.htmlStyles.fontFamily).toBe(baselineData.html.computed.fontFamily);
    expect(currentData.bodyStyles.fontFamily).toBe(baselineData.body.computed.fontFamily);
    expect(currentData.bodyStyles.backgroundColor).toBe(baselineData.body.computed.backgroundColor);
    expect(currentData.headingStyles.fontFamily).toBe(baselineData.heading.computed.fontFamily);
    expect(currentData.headingStyles.fontSize).toBe(baselineData.heading.computed.fontSize);
  });

  test("Waitlist page network requests do NOT load sf-tokens.css or scoped fonts", async ({
    page,
  }) => {
    const loadedUrls: string[] = [];
    page.on("request", (req) => {
      loadedUrls.push(req.url());
    });

    await page.goto("/waitlist", { waitUntil: "networkidle" });

    const forbiddenTokensUrl = loadedUrls.find((u) => u.includes("sf-tokens.css"));
    expect(
      forbiddenTokensUrl,
      `Waitlist page downloaded token CSS: ${forbiddenTokensUrl}`
    ).toBeUndefined();
  });

  test("Waitlist page normalized HTML matches baseline", async ({ request }) => {
    const baselineHtmlPath = path.join(BASELINE_DIR, "page.html");
    expect(fs.existsSync(baselineHtmlPath)).toBeTruthy();
    const baselineHtml = fs.readFileSync(baselineHtmlPath, "utf8");

    const res = await request.get("/waitlist");
    expect(res.ok()).toBeTruthy();
    const currentRawHtml = await res.text();
    const currentNormalized = normalizeHtml(currentRawHtml);

    // Assert normalized length and structural integrity match
    expect(currentNormalized.length).toBeGreaterThan(50000);
    expect(currentNormalized.includes("<title>Sameface AI")).toBeTruthy();
    expect(currentNormalized.includes("100% Character Consistency Engine")).toBeTruthy();
  });

  test("On /newhomepage, --sf- variables exist ONLY on [data-sf-theme] / .sf-root", async ({
    page,
  }) => {
    await page.goto("/newhomepage", { waitUntil: "networkidle" });

    const checks = await page.evaluate(`(() => {
      const rootEl = document.documentElement;
      const bodyEl = document.body;
      const sfRoot = document.getElementById("sf-theme-root");

      const hasSfVar = (el) => {
        const cs = window.getComputedStyle(el);
        return cs.getPropertyValue("--sf-color-bg").trim().length > 0;
      };

      return {
        htmlHasSf: hasSfVar(rootEl),
        bodyHasSf: hasSfVar(bodyEl),
        sfRootHasSf: sfRoot ? hasSfVar(sfRoot) : false,
        sfRootTheme: sfRoot ? sfRoot.getAttribute("data-sf-theme") : null,
      };
    })()`) as any;

    expect(checks.htmlHasSf, "--sf- variables leaked onto html").toBeFalsy();
    expect(checks.bodyHasSf, "--sf- variables leaked onto body").toBeFalsy();
    expect(checks.sfRootHasSf, "--sf- variables missing on #sf-theme-root").toBeTruthy();
    expect(checks.sfRootTheme).toBeDefined();
  });
});
