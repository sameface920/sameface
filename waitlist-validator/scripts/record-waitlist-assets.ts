import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import http from "http";

const PORT = 3009;
const WAITLIST_URL = `http://localhost:${PORT}/waitlist`;
const BASELINES_DIR = path.join(process.cwd(), "e2e", "baselines", "waitlist");

async function recordAssetHashes() {
  console.log("🔍 Recording waitlist page asset hashes...");

  // Launch browser and intercept all loaded .js and .css files
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const assetRequests: { url: string; contentType: string; buffer: Buffer }[] = [];

  page.on("response", async (response) => {
    const url = response.url();
    if (url.includes("/_next/static/") && (url.endsWith(".js") || url.endsWith(".css") || url.includes(".js?") || url.includes(".css?"))) {
      try {
        const buffer = await response.body();
        const contentType = response.headers()["content-type"] || "";
        assetRequests.push({ url, contentType, buffer });
      } catch (err) {
        console.warn(`Failed to capture body for ${url}:`, err);
      }
    }
  });

  // Navigate to waitlist page (assuming server is already running or we test with existing port)
  // Let's connect to the running port (3000 if playwright webServer or 3009)
  const targetUrl = process.env.TARGET_URL || "http://localhost:3000/waitlist";
  await page.goto(targetUrl, { waitUntil: "networkidle" });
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

  await browser.close();

  const outputPath = path.join(BASELINES_DIR, "assets.json");
  fs.writeFileSync(outputPath, JSON.stringify(assetsInfo, null, 2), "utf8");
  console.log(`✅ Recorded ${Object.keys(assetsInfo).length} assets to ${outputPath}`);
}

recordAssetHashes().catch(console.error);
