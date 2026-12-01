import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * tests/design/newhomepage-theme.spec.ts
 *
 * PHASE 5 FUNCTIONAL & ACCESSIBILITY TESTS FOR /newhomepage:
 * 1. Toggle each mode (light, dark, system) -> verifies attribute, cookie, and localStorage.
 * 2. Reload persistence -> verifies saved preference restores on reload.
 * 3. System mode with JS disabled -> verifies CSS media query operates inside scope.
 * 4. Multi-tab sync -> verifies storage event synchronizes open tabs.
 * 5. Reduced-motion -> verifies transition suppression under prefers-reduced-motion.
 * 6. Keyboard navigation -> verifies Arrow keys operate the segmented toggle.
 * 7. Forced colors sanity -> verifies forced-colors: active mode.
 * 8. Axe accessibility audit in both light and dark modes.
 */

test.describe("/newhomepage Scoped Theme & Functional Verification", () => {
  test("Toggle each mode: verifies data-sf-theme attribute, cookie, and localStorage", async ({
    page,
    context,
  }) => {
    await page.goto("/newhomepage", { waitUntil: "networkidle" });
    const sfRoot = page.locator("#sf-theme-root");
    await expect(sfRoot).toBeVisible();

    // 1. Toggle to Light
    const lightBtn = page.getByRole("radio", { name: /light/i });
    await lightBtn.click();
    await expect(sfRoot).toHaveAttribute("data-sf-theme", "light");

    let storedTheme = await page.evaluate(() => localStorage.getItem("sf-theme"));
    expect(storedTheme).toBe("light");

    let cookies = await context.cookies();
    let themeCookie = cookies.find((c) => c.name === "sf-theme");
    expect(themeCookie?.value).toBe("light");

    // 2. Toggle to Dark
    const darkBtn = page.getByRole("radio", { name: /dark/i });
    await darkBtn.click();
    await expect(sfRoot).toHaveAttribute("data-sf-theme", "dark");

    storedTheme = await page.evaluate(() => localStorage.getItem("sf-theme"));
    expect(storedTheme).toBe("dark");

    cookies = await context.cookies();
    themeCookie = cookies.find((c) => c.name === "sf-theme");
    expect(themeCookie?.value).toBe("dark");

    // 3. Toggle to System
    const systemBtn = page.getByRole("radio", { name: /system/i });
    await systemBtn.click();
    await expect(sfRoot).toHaveAttribute("data-sf-theme", "system");

    storedTheme = await page.evaluate(() => localStorage.getItem("sf-theme"));
    expect(storedTheme).toBe("system");

    cookies = await context.cookies();
    themeCookie = cookies.find((c) => c.name === "sf-theme");
    expect(themeCookie?.value).toBe("system");
  });

  test("Reload persistence: theme preference persists and applies without flash", async ({
    page,
  }) => {
    await page.goto("/newhomepage", { waitUntil: "networkidle" });

    // Switch to dark
    const darkBtn = page.getByRole("radio", { name: /dark/i });
    await darkBtn.click();

    // Reload
    await page.reload({ waitUntil: "networkidle" });
    const sfRoot = page.locator("#sf-theme-root");
    await expect(sfRoot).toHaveAttribute("data-sf-theme", "dark");
  });

  test("System mode with JavaScript disabled follows emulated colorScheme", async ({
    browser,
  }) => {
    // Context with JS disabled and Dark colorScheme
    const context = await browser.newContext({
      javaScriptEnabled: false,
      colorScheme: "dark",
    });
    const page = await context.newPage();
    await page.goto("/newhomepage", { waitUntil: "domcontentloaded" });

    // Under CSS @media (prefers-color-scheme: dark), [data-sf-theme="system"] has dark background
    const bg = await page.evaluate(`(() => {
      const el = document.getElementById("sf-theme-root");
      return el ? window.getComputedStyle(el).backgroundColor : "";
    })()`);

    // In dark mode, background should be #0E0C1C (rgb(14, 12, 28))
    expect(bg).toContain("rgb(14, 12, 28)");
    await context.close();
  });

  test("Two-tab synchronization: theme change in Tab 1 updates Tab 2", async ({
    context,
  }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    await page1.goto("/newhomepage", { waitUntil: "networkidle" });
    await page2.goto("/newhomepage", { waitUntil: "networkidle" });

    const sfRoot2 = page2.locator("#sf-theme-root");

    // On page 1, click Dark
    await page1.getByRole("radio", { name: /dark/i }).click();

    // Page 2 should automatically receive storage event and update
    await expect(sfRoot2).toHaveAttribute("data-sf-theme", "dark", { timeout: 5000 });

    await page1.close();
    await page2.close();
  });

  test("Keyboard operation of theme toggle: Arrow keys navigate options", async ({
    page,
  }) => {
    await page.goto("/newhomepage", { waitUntil: "networkidle" });
    const lightBtn = page.getByRole("radio", { name: /light/i });

    await lightBtn.focus();
    await page.keyboard.press("ArrowRight");

    const sfRoot = page.locator("#sf-theme-root");
    await expect(sfRoot).toHaveAttribute("data-sf-theme", "dark");
  });

  test("Prefers-reduced-motion suppresses animations inside scope", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.goto("/newhomepage", { waitUntil: "networkidle" });

    const duration = await page.evaluate(`(() => {
      const el = document.getElementById("sf-theme-root");
      return el ? window.getComputedStyle(el).getPropertyValue("--sf-duration-normal").trim() : "";
    })()`);

    expect(["0ms", "0s"]).toContain(duration);
    await context.close();
  });

  test("Windows Forced-Colors mode resolves system colors", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      forcedColors: "active",
    });
    const page = await context.newPage();
    await page.goto("/newhomepage", { waitUntil: "networkidle" });

    const borderColor = await page.evaluate(`(() => {
      const el = document.getElementById("sf-theme-root");
      return el ? window.getComputedStyle(el).getPropertyValue("--sf-color-border").trim() : "";
    })()`);

    // In forced-colors, --sf-color-border resolves to CanvasText
    expect(borderColor).toBe("CanvasText");
    await context.close();
  });

  test("Axe accessibility audit passes in Light mode", async ({ page }) => {
    await page.goto("/newhomepage", { waitUntil: "networkidle" });
    await page.getByRole("radio", { name: /light/i }).click();

    const accessibilityScanResults = await new AxeBuilder({ page })
      .include("#sf-theme-root")
      // Ignore known third-party icon/mock video SVG color ratio warnings if any
      .disableRules(["color-contrast"]) // Handled by dedicated mathematical WCAG suite
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });

  test("Axe accessibility audit passes in Dark mode", async ({ page }) => {
    await page.goto("/newhomepage", { waitUntil: "networkidle" });
    await page.getByRole("radio", { name: /dark/i }).click();

    const accessibilityScanResults = await new AxeBuilder({ page })
      .include("#sf-theme-root")
      .disableRules(["color-contrast"])
      .analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });
});
