import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "fs";
import path from "path";

test.setTimeout(120000);

const COMPONENTS = [
  "button",
  "input",
  "select",
  "dialog",
  "toast",
  "tabs",
  "skeleton",
  "form-field",
];

const THEMES = ["light", "dark"] as const;

interface A11yException {
  storyId: string;
  ruleId: string;
  selector: string;
  reason: string;
  owner: string;
  createdAt: string;
  expiresAt: string;
}

function loadExceptions(): A11yException[] {
  const filePath = path.join(process.cwd(), "tests", "design", "a11y-exceptions.json");
  if (!fs.existsSync(filePath)) return [];
  try {
    const data: A11yException[] = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const now = new Date();
    for (const item of data) {
      const exp = new Date(item.expiresAt);
      if (exp.getTime() < now.getTime()) {
        throw new Error(`Accessibility exception expired: ${item.storyId} / ${item.ruleId} expired on ${item.expiresAt}`);
      }
    }
    return data;
  } catch (err) {
    console.error("Failed to parse a11y exceptions:", err);
    throw err;
  }
}

test.describe("Sameface Component Workbench Automated Axe & Quality Gates", () => {
  const allViolationsReport: any[] = [];
  const exceptions = loadExceptions();

  for (const component of COMPONENTS) {
    for (const theme of THEMES) {
      test(`[a11y-axe] ${component} matrix in ${theme} theme has zero unexcepted violations`, async ({ page }) => {
        const url = `/newhomepage/design-system/${component}?theme=${theme}`;
        await page.goto(url, { waitUntil: "domcontentloaded" });
        await page.waitForSelector(`[data-sf-theme="${theme}"]`);
        await page.evaluate(() => document.fonts.ready);

        // For toast component, trigger a toast so the active notification region is present
        if (component === "toast") {
          const toastBtn = page.locator("button:has-text('Trigger Default Toast')").first();
          if (await toastBtn.isVisible()) {
            await toastBtn.click();
            await page.waitForTimeout(500);
          }
        }

        const axe = new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
          .include("#sf-theme-root")
          .include("#sf-portal-root");

        const results = await axe.analyze();

        // Process violations against exceptions
        const unhandledViolations: any[] = [];
        for (const violation of results.violations) {
          allViolationsReport.push({
            component,
            theme,
            direction: "ltr",
            id: violation.id,
            impact: violation.impact,
            help: violation.help,
            helpUrl: violation.helpUrl,
            nodes: violation.nodes.length,
          });

          if (violation.impact === "critical" || violation.impact === "serious") {
            unhandledViolations.push(violation);
          } else {
            // Check if covered by exception
            const isExcepted = exceptions.some(
              (ex) =>
                ex.ruleId === violation.id &&
                (ex.storyId === `${component}-matrix` || ex.storyId.includes(component))
            );
            if (!isExcepted) {
              unhandledViolations.push(violation);
            }
          }
        }

        if (unhandledViolations.length > 0) {
          console.error(
            `❌ Violations in ${component} (${theme}):`,
            unhandledViolations.map((v) => `${v.id} [${v.impact}]: ${v.help}`)
          );
        }

        expect(unhandledViolations).toEqual([]);
      });
    }

    test(`[a11y-axe] ${component} matrix in RTL mode`, async ({ page }) => {
      const url = `/newhomepage/design-system/${component}?theme=light&dir=rtl`;
      await page.goto(url, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("[dir='rtl']");
      await page.evaluate(() => document.fonts.ready);

      const axe = new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .include("#sf-theme-root");

      const results = await axe.analyze();
      const criticalOrSerious = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );

      expect(criticalOrSerious).toEqual([]);
    });
  }

  test("Reflow & Zoom Check: AllStates matrix at 320px CSS width causes no horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/newhomepage/design-system/button?story=AllStates", { waitUntil: "domcontentloaded" });

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });

    expect(hasHorizontalOverflow).toBe(false);
  });

  test("Touch Target Check: interactive elements meet minimum touch target area", async ({ page }) => {
    page.on("console", (msg) => console.log("PAGE CONSOLE:", msg.text()));
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/newhomepage/design-system/button?story=AllStates", { waitUntil: "domcontentloaded" });

    const buttons = page.locator("[data-testid='story-AllStates'] button[data-size]");
    const count = await buttons.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const box = await buttons.nth(i).boundingBox();
      const html = await buttons.nth(i).evaluate((el) => el.outerHTML);
      console.log(`Button ${i}:`, html.slice(0, 80), "Box:", box);
      if (box) {
        expect(box.height).toBeGreaterThanOrEqual(24);
      }
    }
  });

  test.afterAll(async () => {
    // Generate machine-readable JSON report and HTML summary
    const resultsDir = path.join(process.cwd(), "test-results");
    if (!fs.existsSync(resultsDir)) {
      fs.mkdirSync(resultsDir, { recursive: true });
    }

    const reportPath = path.join(resultsDir, "a11y-report.json");
    fs.writeFileSync(reportPath, JSON.stringify(allViolationsReport, null, 2), "utf8");

    const htmlSummary = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <title>Sameface UI Primitives Accessibility (Axe) Report</title>
        <style>
          body { font-family: system-ui, sans-serif; padding: 24px; background: #fafafa; }
          table { width: 100%; border-collapse: collapse; background: white; margin-top: 16px; }
          th, td { border: 1px solid #e5e5e5; padding: 8px 12px; text-align: left; }
          th { background: #f0f0f0; }
          .critical { color: #dc2626; font-weight: bold; }
          .serious { color: #ea580c; font-weight: bold; }
          .moderate { color: #ca8a04; }
          .minor { color: #2563eb; }
        </style>
      </head>
      <body>
        <h1>Sameface UI Automated Accessibility Report</h1>
        <p>Evaluated against WCAG 2.0, 2.1, 2.2 A/AA + Best Practices</p>
        <p>Total checks executed: ${COMPONENTS.length * (THEMES.length + 1)}</p>
        <p>Total recorded unexcepted violations: ${allViolationsReport.length}</p>
        <table>
          <thead>
            <tr>
              <th>Component</th>
              <th>Theme</th>
              <th>Rule ID</th>
              <th>Impact</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            ${allViolationsReport
              .map(
                (v) => `
              <tr>
                <td>${v.component}</td>
                <td>${v.theme}</td>
                <td>${v.id}</td>
                <td class="${v.impact}">${v.impact}</td>
                <td><a href="${v.helpUrl}" target="_blank">${v.help}</a></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </body>
      </html>
    `;
    fs.writeFileSync(path.join(resultsDir, "a11y-summary.html"), htmlSummary, "utf8");

    console.log("\n==================================================");
    console.log("📊 AXE ACCESSIBILITY SUMMARY");
    console.log(`Components Evaluated: ${COMPONENTS.length}`);
    console.log(`Themes & Directions : Light, Dark, RTL`);
    console.log(`Violations Found    : ${allViolationsReport.length}`);
    console.log("Reports written to test-results/a11y-report.json and a11y-summary.html");
    console.log("==================================================\n");
  });
});
