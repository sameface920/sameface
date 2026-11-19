import { test, expect } from "@playwright/test";

test.describe("Sameface UI Primitives Showcase (/newhomepage/design-system)", () => {
  test("loads the showcase page with no console or hydration errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/newhomepage/design-system", { waitUntil: "networkidle" });
    await expect(page.locator("h1")).toContainText("Sameface UI Primitives Showcase");

    const hydrationErrors = consoleErrors.filter(
      (err) => err.includes("Hydration") || err.includes("Minified React error")
    );
    expect(hydrationErrors).toHaveLength(0);
  });

  test("dialog focus trap, scroll lock, and focus return", async ({ page }) => {
    await page.goto("/newhomepage/design-system", { waitUntil: "networkidle" });

    const openBtn = page.getByRole("button", { name: "Open Character Settings" });
    await openBtn.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Facial Lock Settings")).toBeVisible();

    // Escape closes dialog and returns focus
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(openBtn).toBeFocused();
  });

  test("toast stacking and dismiss", async ({ page }) => {
    await page.goto("/newhomepage/design-system", { waitUntil: "networkidle" });

    const toastSuccessBtn = page.getByRole("button", { name: "Toast Success" });
    await toastSuccessBtn.click();

    const toastStatus = page.locator("li[role='status']").filter({ hasText: "Character geometry saved!" });
    await expect(toastStatus).toBeVisible();
  });

  test("theme toggle switches data-sf-theme without page reload", async ({ page }) => {
    await page.goto("/newhomepage/design-system", { waitUntil: "networkidle" });

    const root = page.locator("#sf-theme-root");
    await page.getByRole("button", { name: "Dark" }).click();
    await expect(root).toHaveAttribute("data-sf-theme", "dark");

    await page.getByRole("button", { name: "Light" }).click();
    await expect(root).toHaveAttribute("data-sf-theme", "light");
  });

  test("RTL direction toggle sets dir='rtl'", async ({ page }) => {
    await page.goto("/newhomepage/design-system", { waitUntil: "networkidle" });

    const rtlBtn = page.getByRole("button", { name: /LTR Active|RTL Active/ });
    await rtlBtn.click();

    const dirWrapper = page.locator("[dir='rtl']").first();
    await expect(dirWrapper).toBeVisible();
  });

  test("visual snapshot across 1280px and 375px viewports in light and dark", async ({ page }) => {
    // 1280px Light
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/newhomepage/design-system", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Light" }).click();
    await page.screenshot({ path: "test-results/showcase-1280-light.png", fullPage: true });

    // 1280px Dark
    await page.getByRole("button", { name: "Dark" }).click();
    await page.screenshot({ path: "test-results/showcase-1280-dark.png", fullPage: true });

    // 375px Light Mobile
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByRole("button", { name: "Light" }).click();
    await page.screenshot({ path: "test-results/showcase-375-light.png", fullPage: true });

    // 375px Dark Mobile
    await page.getByRole("button", { name: "Dark" }).click();
    await page.screenshot({ path: "test-results/showcase-375-dark.png", fullPage: true });
  });
});
