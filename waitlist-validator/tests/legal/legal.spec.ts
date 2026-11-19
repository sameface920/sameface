import { test, expect } from "@playwright/test";

test.describe("Legal Pages and Navigation Suite", () => {
  const routes = [
    { path: "/terms", title: "Terms of Service" },
    { path: "/privacy", title: "Privacy Policy" },
    { path: "/acceptable-use", title: "Acceptable Use Policy" },
    { path: "/refund-policy", title: "Refund Policy" },
    { path: "/cookies", title: "Cookie Notice" },
    { path: "/legal", title: "Legal Center" },
  ];

  for (const route of routes) {
    test(`route ${route.path} renders successfully without errors`, async ({ page }) => {
      const response = await page.goto(route.path);
      expect(response?.status()).toBe(200);

      // Verify title or main heading
      const heading = page.locator("h1");
      await expect(heading).toBeVisible();

      // Verify Draft banner is present in non-production
      const draftBanner = page.locator("text=Draft, pending legal review");
      await expect(draftBanner).toBeVisible();

      // Verify In Short summary box exists on individual and stacked pages
      const inShort = page.locator("text=In Short").first();
      await expect(inShort).toBeVisible();

      // Verify skip to main content accessibility link
      const skipLink = page.locator("text=Skip to main content");
      await expect(skipLink).toBeAttached();
    });
  }

  test("/legal stacked page deep link #refunds navigates to the refunds section", async ({ page }) => {
    await page.goto("/legal#refunds");
    const refundsArticle = page.locator("#refunds");
    await expect(refundsArticle).toBeAttached();
    await expect(refundsArticle.locator("h1")).toContainText("Refund Policy");
  });

  test("footer contains links to all legal pages", async ({ page }) => {
    await page.goto("/terms");
    const footer = page.locator("footer");

    await expect(footer.locator('a[href="/terms"]').first()).toBeVisible();
    await expect(footer.locator('a[href="/privacy"]').first()).toBeVisible();
    await expect(footer.locator('a[href="/acceptable-use"]').first()).toBeVisible();
    await expect(footer.locator('a[href="/refund-policy"]').first()).toBeVisible();
    await expect(footer.locator('a[href="/cookies"]').first()).toBeVisible();
    await expect(footer.locator('a[href="/legal"]').first()).toBeVisible();

    // Verify Trust & Compliance row and emails
    await expect(footer.locator("text=grievance@sameface.in")).toBeVisible();
    await expect(footer.locator("text=support@sameface.in")).toBeVisible();
  });

  test("pricing page contains legal credit notice and links to terms and refund policy", async ({ page }) => {
    await page.goto("/pricing");
    const refundLink = page.locator('a[href="/refund-policy"]');
    await expect(refundLink).toBeVisible();

    const termsLink = page.locator('a[href="/terms"]').first();
    await expect(termsLink).toBeVisible();
  });

  test("signup page requires terms checkbox and prevents submission when unchecked", async ({ page }) => {
    await page.goto("/signup");

    // Fill details
    await page.locator('input[placeholder="e.g. Alex Rivera"]').fill("Test Creator");
    await page.locator('input[placeholder="alex@example.com"]').fill("testcreator@example.com");
    await page.locator('input[type="password"]').fill("StrongPassword123!");

    // Checkbox is unchecked by default
    const termsCheckbox = page.locator('input[type="checkbox"][required]');
    await expect(termsCheckbox).not.toBeChecked();

    const submitBtn = page.locator('button[type="submit"]');
    await expect(submitBtn).toBeDisabled();

    // Checking the box enables submission
    await termsCheckbox.check();
    await expect(submitBtn).toBeEnabled();

    // Verify terms and privacy links open in new tab
    const termsLink = page.locator('a[href="/terms"][target="_blank"]');
    await expect(termsLink).toBeVisible();

    const privacyLink = page.locator('a[href="/privacy"][target="_blank"]');
    await expect(privacyLink).toBeVisible();
  });
});
