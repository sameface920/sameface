import { chromium } from "@playwright/test";
import { spawn, ChildProcess } from "child_process";
import fs from "fs";
import path from "path";
import http from "http";

const PORT = 3009;
const BASE_URL = `http://localhost:${PORT}`;
const WAITLIST_URL = `${BASE_URL}/waitlist`;
const OUTPUT_DIR = path.join(process.cwd(), "e2e", "baselines", "waitlist");

async function waitForServer(url: string, timeoutMs = 45000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise<void>((resolve, reject) => {
        const req = http.get(url, (res) => {
          if (res.statusCode && res.statusCode < 500) {
            resolve();
          } else {
            reject(new Error(`Status ${res.statusCode}`));
          }
        });
        req.on("error", reject);
        req.end();
      });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 600));
    }
  }
  throw new Error(`Server failed to start at ${url} within ${timeoutMs}ms`);
}

function normalizeHtml(html: string): string {
  return html
    // Normalize script nonces
    .replace(/nonce="[^"]*"/g, 'nonce="[NORMALIZED_NONCE]"')
    // Normalize Next.js build IDs in asset URLs
    .replace(/\/_next\/static\/[a-zA-Z0-9_-]+\/_buildManifest\.js/g, "/_next/static/[BUILD_ID]/_buildManifest.js")
    .replace(/\/_next\/static\/[a-zA-Z0-9_-]+\/_ssgManifest\.js/g, "/_next/static/[BUILD_ID]/_ssgManifest.js")
    .replace(/"buildId":"[^"]*"/g, '"buildId":"[BUILD_ID]"')
    // Normalize CSS hashes if generated dynamically
    .replace(/\/_next\/static\/chunks\/[^"']+\.css/g, "/_next/static/chunks/[CSS_BUNDLE].css")
    // Normalize newlines and trim
    .trim();
}

async function recordBaseline() {
  console.log("📸 Starting Waitlist Baseline Recording...");

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  // 1. Start next start server on PORT 3009
  console.log(`🚀 Starting production Next.js server on port ${PORT}...`);
  const serverProcess: ChildProcess = spawn(
    process.platform === "win32" ? "npx.cmd" : "npx",
    ["next", "start", "-p", String(PORT)],
    {
      cwd: process.cwd(),
      stdio: "pipe",
      shell: true,
      env: { ...process.env, PORT: String(PORT), NODE_ENV: "production" },
    }
  );

  let serverOutput = "";
  serverProcess.stdout?.on("data", (d) => {
    serverOutput += d.toString();
  });
  serverProcess.stderr?.on("data", (d) => {
    serverOutput += d.toString();
  });

  try {
    await waitForServer(WAITLIST_URL, 60000);
    console.log("✅ Next.js server is up and responding.");

    const browser = await chromium.launch({ headless: true });

    // 2. Capture 8 screenshots: widths 375, 768, 1280, 1920 across light and dark
    const widths = [375, 768, 1280, 1920];
    const schemes: ("light" | "dark")[] = ["light", "dark"];

    for (const width of widths) {
      for (const scheme of schemes) {
        const screenshotName = `waitlist-${width}-${scheme}.png`;
        const screenshotPath = path.join(OUTPUT_DIR, screenshotName);
        console.log(`🖼️  Capturing screenshot: ${screenshotName} (${width}px, ${scheme})...`);

        const context = await browser.newContext({
          viewport: { width, height: 900 },
          colorScheme: scheme,
          deviceScaleFactor: 1,
        });

        const page = await context.newPage();

        // Inject script to freeze animations and dynamic timers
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

        await page.goto(WAITLIST_URL, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(600);

        await page.screenshot({
          path: screenshotPath,
          fullPage: true,
          animations: "disabled",
        });

        await context.close();
      }
    }

    // 3. Capture Computed Styles JSON dump
    console.log("📊 Extracting computed styles & custom properties...");
    const inspectContext = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      colorScheme: "dark",
    });
    const inspectPage = await inspectContext.newPage();
    await inspectPage.goto(WAITLIST_URL, { waitUntil: "networkidle" });
    await inspectPage.waitForTimeout(500);

    const computedData = await inspectPage.evaluate(`(() => {
      const rootEl = document.documentElement;
      const bodyEl = document.body;
      const h1El = document.querySelector("h1");

      const getCustomProps = (el) => {
        const computed = window.getComputedStyle(el);
        const props = {};
        for (let i = 0; i < computed.length; i++) {
          const name = computed[i];
          if (name.startsWith("--")) {
            props[name] = computed.getPropertyValue(name).trim();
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

      const stylesheets = [];
      document.querySelectorAll('link[rel="stylesheet"]').forEach((link) => {
        if (link.href) stylesheets.push(link.href);
      });

      const fonts = [];
      if (document.fonts && document.fonts.forEach) {
        document.fonts.forEach((font) => {
          fonts.push(font.family + " (" + font.weight + " " + font.style + ") - " + font.status);
        });
      }

      return {
        timestamp: new Date().toISOString(),
        url: window.location.href,
        html: {
          customProperties: getCustomProps(rootEl),
          computed: getStyles(rootEl),
        },
        body: {
          customProperties: getCustomProps(bodyEl),
          computed: getStyles(bodyEl),
        },
        heading: {
          tag: h1El ? h1El.tagName.toLowerCase() : null,
          text: h1El ? h1El.textContent.trim().slice(0, 100) : null,
          computed: getStyles(h1El),
        },
        stylesheets,
        fonts,
      };
    })()`);

    await inspectContext.close();
    await browser.close();

    const computedPath = path.join(OUTPUT_DIR, "computed.json");
    fs.writeFileSync(computedPath, JSON.stringify(computedData, null, 2), "utf8");
    console.log(`✅ Saved computed styles dump to: ${computedPath}`);

    // 4. Record Normalized Page HTML and Build Size
    console.log("📄 Fetching raw page HTML & build statistics...");
    const rawHtml = await new Promise<string>((resolve, reject) => {
      http.get(WAITLIST_URL, (res) => {
        let data = "";
        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => resolve(data));
        res.on("error", reject);
      });
    });

    const normalizedHtml = normalizeHtml(rawHtml);
    const htmlPath = path.join(OUTPUT_DIR, "page.html");
    fs.writeFileSync(htmlPath, normalizedHtml, "utf8");
    console.log(`✅ Saved normalized waitlist HTML to: ${htmlPath}`);

    // Build size info
    const buildSizeInfo = {
      timestamp: new Date().toISOString(),
      rawHtmlBytes: Buffer.byteLength(rawHtml, "utf8"),
      normalizedHtmlBytes: Buffer.byteLength(normalizedHtml, "utf8"),
    };
    fs.writeFileSync(
      path.join(OUTPUT_DIR, "build-size.json"),
      JSON.stringify(buildSizeInfo, null, 2),
      "utf8"
    );

    console.log("\n🎉 Phase 0 Baseline recording COMPLETE!");
  } finally {
    // Kill server process
    if (serverProcess.pid) {
      if (process.platform === "win32") {
        spawn("taskkill", ["/pid", String(serverProcess.pid), "/f", "/t"]);
      } else {
        serverProcess.kill("SIGTERM");
      }
    }
  }
}

recordBaseline().catch((err) => {
  console.error("❌ Failed to record baseline:", err);
  process.exit(1);
});
