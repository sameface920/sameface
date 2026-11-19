import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  buildCsp,
  buildHeaders,
  validateHttpsOrigin,
  generateNonce,
  resolveCspMode,
  TURNSTILE_ORIGIN,
  GOOGLE_APIS_SCRIPT_ORIGIN,
  VERCEL_LIVE_ORIGIN,
} from "../csp";

describe("Content Security Policy & Security Headers Builder Unit Tests", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("validateHttpsOrigin", () => {
    it("accepts valid https origins", () => {
      expect(validateHttpsOrigin("https://media.sameface.ai")).toBe("https://media.sameface.ai");
      expect(validateHttpsOrigin("https://uploads.r2.cloudflarestorage.com")).toBe(
        "https://uploads.r2.cloudflarestorage.com"
      );
    });

    it("strips subpaths, query strings, and fragments down to origin", () => {
      expect(validateHttpsOrigin("https://media.sameface.ai/subpath?query=1#frag")).toBe(
        "https://media.sameface.ai"
      );
    });

    it("rejects non-https schemes (http, ftp, javascript)", () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      expect(validateHttpsOrigin("http://insecure.example.com")).toBeNull();
      expect(validateHttpsOrigin("javascript:alert(1)")).toBeNull();
      expect(warnSpy).toHaveBeenCalled();
      warnSpy.mockRestore();
    });

    it("rejects wildcards in origins", () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      expect(validateHttpsOrigin("https://*.example.com")).toBeNull();
      expect(validateHttpsOrigin("https://*")).toBeNull();
      expect(warnSpy).toHaveBeenCalled();
      warnSpy.mockRestore();
    });

    it("handles null, undefined, and empty strings gracefully without throwing", () => {
      expect(validateHttpsOrigin(null)).toBeNull();
      expect(validateHttpsOrigin(undefined)).toBeNull();
      expect(validateHttpsOrigin("")).toBeNull();
      expect(validateHttpsOrigin("   ")).toBeNull();
    });
  });

  describe("generateNonce", () => {
    it("generates a valid, cryptographically non-empty base64 string", () => {
      const nonce1 = generateNonce();
      const nonce2 = generateNonce();
      expect(nonce1).toBeTruthy();
      expect(nonce2).toBeTruthy();
      expect(nonce1).not.toBe(nonce2);
      // Valid base64 check
      expect(Buffer.from(nonce1, "base64").toString("base64")).toBe(nonce1);
    });
  });

  describe("resolveCspMode", () => {
    it("honors explicit mode argument over environment", () => {
      expect(resolveCspMode("enforce", "development")).toBe("enforce");
      expect(resolveCspMode("off", "production")).toBe("off");
      expect(resolveCspMode("report-only", "development")).toBe("report-only");
    });

    it("reads from CSP_MODE environment variable when mode argument is omitted", () => {
      process.env.CSP_MODE = "enforce";
      expect(resolveCspMode(undefined, "development")).toBe("enforce");
      process.env.CSP_MODE = "off";
      expect(resolveCspMode(undefined, "production")).toBe("off");
    });

    it("defaults to 'report-only' in staging and production if CSP_MODE is not set", () => {
      delete process.env.CSP_MODE;
      expect(resolveCspMode(undefined, "production")).toBe("report-only");
      expect(resolveCspMode(undefined, "staging")).toBe("report-only");
    });

    it("defaults to 'off' in development if CSP_MODE is not set", () => {
      delete process.env.CSP_MODE;
      expect(resolveCspMode(undefined, "development")).toBe("off");
      expect(resolveCspMode(undefined, "test")).toBe("off");
    });
  });

  describe("buildCsp Directives & Integrity", () => {
    it("contains nonce and strict-dynamic when nonce is provided", () => {
      const nonce = "dGVzdC1ub25jZS0xMjM0NQ==";
      const csp = buildCsp({ nonce, env: "production" });

      expect(csp).toContain(`'nonce-${nonce}'`);
      expect(csp).toContain("'strict-dynamic'");
      expect(csp).toContain("https:"); // CSP3 fallback for legacy browsers
    });

    it("allows 'unsafe-eval' in development mode ONLY", () => {
      const devCsp = buildCsp({ env: "development" });
      expect(devCsp).toContain("'unsafe-eval'");

      const prodCsp = buildCsp({ env: "production" });
      expect(prodCsp).not.toContain("'unsafe-eval'");

      const stagingCsp = buildCsp({ env: "staging" });
      expect(stagingCsp).not.toContain("'unsafe-eval'");
    });

    it("refuses to build a policy with wildcards in script-src and throws an Error", () => {
      expect(() =>
        buildCsp({
          env: "production",
          extraScriptOrigins: ["https://*"],
        })
      ).toThrowError(/wildcard/i);

      expect(() =>
        buildCsp({
          env: "production",
          extraScriptOrigins: ["*"],
        })
      ).toThrowError(/wildcard/i);
    });

    it("enforces frame-ancestors is 'none' and object-src is 'none'", () => {
      const csp = buildCsp({ env: "production" });
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("base-uri 'self'");
    });

    it("contains every standard directive exactly once", () => {
      const csp = buildCsp({ env: "production", nonce: "test" });
      const directives = [
        "default-src",
        "script-src",
        "style-src",
        "img-src",
        "media-src",
        "font-src",
        "connect-src",
        "frame-src",
        "worker-src",
        "manifest-src",
        "object-src",
        "base-uri",
        "form-action",
        "frame-ancestors",
        "upgrade-insecure-requests",
        "report-uri",
        "report-to",
      ];

      for (const d of directives) {
        const matches = csp.match(new RegExp(`(?:^|;\\s*)${d}\\b`, "g"));
        expect(matches).not.toBeNull();
        expect(matches?.length).toBe(1);
      }
    });

    it("excludes Vercel preview origins in production and includes them in preview", () => {
      const prodCsp = buildCsp({ env: "production", isPreview: false });
      expect(prodCsp).not.toContain(VERCEL_LIVE_ORIGIN);

      const previewCsp = buildCsp({ env: "production", isPreview: true });
      expect(previewCsp).toContain(VERCEL_LIVE_ORIGIN);
    });

    it("injects and validates dynamic env origins into img-src, media-src, connect-src, and frame-src", () => {
      const csp = buildCsp({
        env: "production",
        mediaOrigin: "https://media.sameface.ai",
        r2UploadOrigin: "https://r2-upload.sameface.ai",
        analyticsOrigins: ["https://analytics.google.com"],
        firebaseAuthDomain: "sameface-ai.firebaseapp.com",
      });

      expect(csp).toContain("https://media.sameface.ai");
      expect(csp).toContain("https://r2-upload.sameface.ai");
      expect(csp).toContain("https://analytics.google.com");
      expect(csp).toContain("https://sameface-ai.firebaseapp.com");
    });

    it("includes Cloudflare Turnstile and Google Identity in script-src and frame-src", () => {
      const csp = buildCsp({ env: "production" });
      expect(csp).toContain(TURNSTILE_ORIGIN);
      expect(csp).toContain(GOOGLE_APIS_SCRIPT_ORIGIN);
      expect(csp).toContain("https://accounts.google.com");
    });
  });

  describe("buildHeaders Baseline Set & Rules", () => {
    it("returns all baseline security headers with exact required values", () => {
      const headers = buildHeaders({ env: "production", mode: "report-only" });

      expect(headers["Strict-Transport-Security"]).toBe("max-age=86400");
      expect(headers["X-Content-Type-Options"]).toBe("nosniff");
      expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
      expect(headers["X-Frame-Options"]).toBe("DENY");
      expect(headers["Permissions-Policy"]).toContain("camera=()");
      expect(headers["Permissions-Policy"]).toContain("interest-cohort=()");
      expect(headers["Cross-Origin-Opener-Policy"]).toBe("same-origin-allow-popups");
      expect(headers["Cross-Origin-Resource-Policy"]).toBe("same-site");
      expect(headers["X-DNS-Prefetch-Control"]).toBe("off");
      expect(headers["Reporting-Endpoints"]).toBe('csp-endpoint="/api/csp-report"');
      expect(headers["Content-Security-Policy-Report-Only"]).toBeTruthy();
      expect(headers["Content-Security-Policy"]).toBeUndefined();
    });

    it("includes includeSubDomains in HSTS when includeSubdomains is true", () => {
      const headers = buildHeaders({ env: "production", includeSubdomains: true });
      expect(headers["Strict-Transport-Security"]).toBe("max-age=86400; includeSubDomains");
    });

    it("switches to Content-Security-Policy when mode is 'enforce'", () => {
      const headers = buildHeaders({ env: "production", mode: "enforce" });
      expect(headers["Content-Security-Policy"]).toBeTruthy();
      expect(headers["Content-Security-Policy-Report-Only"]).toBeUndefined();
    });

    it("omits CSP header when mode is 'off'", () => {
      const headers = buildHeaders({ env: "production", mode: "off" });
      expect(headers["Content-Security-Policy"]).toBeUndefined();
      expect(headers["Content-Security-Policy-Report-Only"]).toBeUndefined();
      // Baseline headers remain intact
      expect(headers["X-Frame-Options"]).toBe("DENY");
    });

    it("attaches Cache-Control: no-store and X-Robots-Tag for /app, /admin, /auth, /api routes", () => {
      const appHeaders = buildHeaders({ pathname: "/app/dashboard" });
      expect(appHeaders["Cache-Control"]).toBe("no-store, no-cache, must-revalidate, proxy-revalidate");
      expect(appHeaders["X-Robots-Tag"]).toBe("noindex, nofollow");

      const apiHeaders = buildHeaders({ pathname: "/api/user" });
      expect(apiHeaders["Cache-Control"]).toBe("no-store, no-cache, must-revalidate, proxy-revalidate");
      expect(apiHeaders["X-Robots-Tag"]).toBe("noindex, nofollow");

      const marketingHeaders = buildHeaders({ pathname: "/pricing" });
      expect(marketingHeaders["Cache-Control"]).toBeUndefined();
      expect(marketingHeaders["X-Robots-Tag"]).toBeUndefined();
    });
  });
});
