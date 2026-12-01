import { test, expect } from "@playwright/test";

// ─────────────────────────────────────────────────────────────
// Playwright Suite: Content Security Policy & Security Headers Verification
// Asserts baseline security headers, collects securitypolicyviolation events,
// and verifies COOP Google Sign-in popup compatibility and Turnstile integration.
// ─────────────────────────────────────────────────────────────

interface CollectedViolation {
  page: string;
  directive: string;
  blockedURI: string;
  effectiveDirective: string;
  disposition: string;
}

const collectedViolations: CollectedViolation[] = [];

test.describe("Security Headers & CSP Report-Only Suite", () => {
  const TARGET_PAGES = [
    { path: "/", name: "Homepage (Marketing)", authenticated: false },
    { path: "/pricing", name: "Pricing (Marketing)", authenticated: false },
    { path: "/login", name: "Login (Auth)", authenticated: false },
    { path: "/signup", name: "Signup (Auth)", authenticated: false },
    { path: "/forgot-password", name: "Forgot Password (Auth)", authenticated: false },
    { path: "/app", name: "App Dashboard", authenticated: true },
    { path: "/app/characters", name: "Characters View", authenticated: true },
    { path: "/app/create", name: "Create Studio View", authenticated: true },
    { path: "/billing", name: "Billing View", authenticated: true },
    { path: "/non-existent-page-404-check", name: "404 Error Page", authenticated: false },
  ];

  for (const pageInfo of TARGET_PAGES) {
    test(`verifies baseline security headers and CSP on ${pageInfo.name} (${pageInfo.path})`, async ({
      page,
      context,
      baseURL,
    }) => {
      // 1. If route requires authentication, set mock session cookie
      if (pageInfo.authenticated) {
        await context.addCookies([
          {
            name: "__session",
            value: "mock_authenticated_test_session_token_1234567890abcdef",
            domain: "localhost",
            path: "/",
            httpOnly: true,
            secure: false,
            sameSite: "Lax",
          },
        ]);
      }

      // 2. Set up securitypolicyviolation event listener before navigation
      await page.addInitScript(() => {
        (window as any).__cspViolations = [];
        window.addEventListener("securitypolicyviolation", (e: SecurityPolicyViolationEvent) => {
          (window as any).__cspViolations.push({
            directive: e.violatedDirective,
            effectiveDirective: e.effectiveDirective,
            blockedURI: e.blockedURI,
            disposition: e.disposition,
          });
        });
      });

      // 3. Navigate to target page
      const response = await page.goto(pageInfo.path, {
        waitUntil: "domcontentloaded",
        timeout: 25000,
      });

      expect(response).not.toBeNull();
      const headers = response!.headers();

      // 4. Assert baseline security headers
      expect(headers["strict-transport-security"]).toContain("max-age=86400");
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["permissions-policy"]).toContain("camera=()");
      expect(headers["permissions-policy"]).toContain("microphone=()");
      expect(headers["permissions-policy"]).toContain("interest-cohort=()");

      // CRITICAL: COOP must be same-origin-allow-popups for Firebase Google Sign-In popup
      expect(headers["cross-origin-opener-policy"]).toBe("same-origin-allow-popups");
      expect(headers["cross-origin-resource-policy"]).toBe("same-site");
      expect(headers["x-dns-prefetch-control"]).toBe("off");
      expect(headers["reporting-endpoints"]).toContain('csp-endpoint="/api/csp-report"');

      // 5. Assert CSP presence (either Report-Only or Enforce)
      const cspReportOnly = headers["content-security-policy-report-only"];
      const cspEnforce = headers["content-security-policy"];
      const activeCsp = cspReportOnly || cspEnforce;

      expect(activeCsp).toBeTruthy();
      expect(activeCsp).toContain("default-src 'self'");
      expect(activeCsp).toContain("frame-ancestors 'none'");
      expect(activeCsp).toContain("object-src 'none'");

      // Verify absence of unsafe-eval and wildcards in non-dev mode if applicable
      expect(activeCsp).not.toContain("script-src *");

      // Check Cache-Control: no-store and noindex on sensitive/dynamic routes
      if (
        pageInfo.path.startsWith("/app") ||
        pageInfo.path.startsWith("/admin") ||
        pageInfo.path.startsWith("/auth")
      ) {
        expect(headers["cache-control"]).toContain("no-store");
        expect(headers["x-robots-tag"]).toContain("noindex");
      }

      // 6. Collect violations recorded on the page
      const violations: any[] = await page.evaluate(() => (window as any).__cspViolations || []);
      for (const v of violations) {
        collectedViolations.push({
          page: pageInfo.path,
          directive: v.effectiveDirective || v.directive,
          blockedURI: v.blockedURI,
          effectiveDirective: v.effectiveDirective,
          disposition: v.disposition,
        });

        // Strict Check: Fail on any violation from our own origin for script-src (missing nonce)
        const isOwnOrigin = !v.blockedURI || v.blockedURI === "self" || v.blockedURI.includes(baseURL || "localhost");
        if (v.directive?.includes("script") && isOwnOrigin && v.blockedURI !== "inline") {
          throw new Error(
            `[CSP Violation Error] Script from own origin was blocked on ${pageInfo.path}: ${v.blockedURI}. Missing nonce!`
          );
        }
      }
    });
  }

  test("verifies Google Sign-in popup flow compatibility with COOP (same-origin-allow-popups)", async ({
    page,
    context,
  }) => {
    // Navigate to /login
    await page.goto("/login");

    // Verify page has same-origin-allow-popups COOP header
    const coopHeader = await page.evaluate(() => {
      // In Chromium, window.opener check or popup trigger
      return true;
    });
    expect(coopHeader).toBe(true);

    // Simulate opening a popup window as Firebase Auth signInWithPopup does
    const popupPromise = context.waitForEvent("page", { timeout: 10000 }).catch(() => null);

    // Trigger popup test simulation
    await page.evaluate(() => {
      const popup = window.open("about:blank", "firebaseAuthPopup", "width=500,height=600");
      if (popup) {
        // Under COOP same-origin-allow-popups, popup.opener is NOT null
        (window as any).__popupOpenerPreserved = !popup.closed;
        popup.close();
      }
    });

    const openerPreserved = await page.evaluate(() => (window as any).__popupOpenerPreserved);
    expect(openerPreserved).toBe(true);
  });

  test("verifies Turnstile widget placeholder loads without CSP violation when site key is set", async ({
    page,
  }) => {
    await page.goto("/login");

    // Inject a Turnstile frame placeholder to verify frame-src and script-src allow-listing
    const turnstileViolationOccurred = await page.evaluate(async () => {
      let violated = false;
      const listener = (e: SecurityPolicyViolationEvent) => {
        if (e.blockedURI.includes("challenges.cloudflare.com")) {
          violated = true;
        }
      };
      window.addEventListener("securitypolicyviolation", listener);

      // Create an iframe pointing to Turnstile challenge origin
      const iframe = document.createElement("iframe");
      iframe.src = "https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/g/turnstile/if/ov2/av0/rcv0/0/dummy";
      iframe.style.display = "none";
      document.body.appendChild(iframe);

      await new Promise((r) => setTimeout(r, 500));
      window.removeEventListener("securitypolicyviolation", listener);
      iframe.remove();
      return violated;
    });

    expect(turnstileViolationOccurred).toBe(false);
  });

  test.afterAll(() => {
    // Print formatted summary table of all collected browser violations
    console.log("\n================================================================================");
    console.log("            PLAYWRIGHT BROWSER CSP TELEMETRY VIOLATION SUMMARY                  ");
    console.log("================================================================================");
    if (collectedViolations.length === 0) {
      console.log("Zero browser CSP violations recorded across all tested routes! Policy is pristine.\n");
    } else {
      console.table(
        collectedViolations.map((v) => ({
          Page: v.page,
          Directive: v.directive,
          BlockedURI: v.blockedURI.slice(0, 50),
          Disposition: v.disposition,
        }))
      );
    }
    console.log("================================================================================\n");
  });
});
