import { test } from "@playwright/test";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const BASELINES_DIR = path.join(process.cwd(), "e2e", "baselines", "waitlist");

test("Record waitlist asset hashes into assets.json", async ({ page }) => {
  const assetRequests: { url: string; contentType: string; buffer: Buffer }[] = [];

  page.on("response", async (response) => {
    const url = response.url();
    if (
      url.includes("/_next/static/") &&
      (url.endsWith(".js") || url.endsWith(".css") || url.includes(".js?") || url.includes(".css?"))
    ) {
      try {
        const buffer = await response.body();
        const contentType = response.headers()["content-type"] || "";
        assetRequests.push({ url, contentType, buffer });
      } catch (err) {
        console.warn(`Failed to capture body for ${url}:`, err);
      }
    }
  });

  await page.goto("/waitlist", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);

  const assetsInfo: Record<string, { size: number; sha256: string; contentType: string }> = {};

  for (const asset of assetRequests) {
    const parsedUrl = new URL(asset.url);
    const pathname = parsedUrl.pathname;
    const sha256 = crypto.createHash("sha256").update(asset.buffer).digest("hex");
    assetsInfo[pathname] = {
      size: asset.buffer.length,
      sha256,
      contentType: asset.contentType,
    };
  }

  const outputPath = path.join(BASELINES_DIR, "assets.json");
  fs.writeFileSync(outputPath, JSON.stringify(assetsInfo, null, 2), "utf8");
  console.log(`✅ Recorded ${Object.keys(assetsInfo).length} assets into ${outputPath}`);
});
