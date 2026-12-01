import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const OUTPUT_DIR = path.join(process.cwd(), "e2e", "screenshots", "newhomepage");
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

async function captureScreenshots() {
  const browser = await chromium.launch({ headless: true });
  const viewports = [
    { name: "mobile", width: 375, height: 812 },
    { name: "desktop", width: 1280, height: 900 },
  ];
  const modes: ("light" | "dark" | "system")[] = ["light", "dark", "system"];

  for (const vp of viewports) {
    for (const mode of modes) {
      const filename = `newhomepage-${vp.name}-${mode}.png`;
      const filePath = path.join(OUTPUT_DIR, filename);

      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        colorScheme: mode === "system" ? "dark" : (mode as any),
        deviceScaleFactor: 1,
      });

      const page = await context.newPage();
      await page.goto("http://localhost:3000/newhomepage", { waitUntil: "networkidle" });

      if (mode !== "system") {
        const radio = page.getByRole("radio", { name: new RegExp(mode, "i") });
        if (await radio.isVisible()) {
          await radio.click();
          await page.waitForTimeout(300);
        }
      }

      await page.screenshot({
        path: filePath,
        fullPage: false,
      });

      console.log(`📸 Captured: ${filename}`);
      await context.close();
    }
  }

  await browser.close();
  console.log("✅ All /newhomepage screenshots captured successfully.");
}

captureScreenshots().catch(console.error);
