import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  parseAndNormalizeCspPayload,
  checkCspRateLimit,
  recordViolation,
  flushAggregatedViolations,
  resetCspReportState,
  extractBrowserFamily,
  MAX_BODY_BYTES,
  MAX_REPORTS_PER_MINUTE_PER_IP,
} from "../csp-report-handler";
import { POST, GET, PUT, DELETE } from "@/app/api/csp-report/route";
import { NextRequest } from "next/server";

describe("CSP Violation Report Normalizer & Ingestion Endpoint Tests", () => {
  beforeEach(() => {
    resetCspReportState();
    vi.restoreAllMocks();
  });

  describe("Payload Normalization & Sanitization", () => {
    it("parses legacy report-uri format correctly", () => {
      const legacyPayload = {
        "csp-report": {
          "document-uri": "https://sameface.ai/app/create?step=2&token=secret_123#preview",
          "effective-directive": "script-src-elem",
          "blocked-uri": "https://malicious-cdn.com/bad.js?payload=evil#hash",
          disposition: "report",
          "line-number": 42,
          "column-number": 15,
          "source-file": "https://sameface.ai/chunks/main.js?v=1",
          "script-sample": "console.log('secret_canary_key_123');",
        },
      };

      const violations = parseAndNormalizeCspPayload(
        legacyPayload,
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      );

      expect(violations.length).toBe(1);
      const v = violations[0];
      expect(v.directive).toBe("script-src-elem");
      // Blocked URI must be stripped to scheme + host only
      expect(v.blockedOrigin).toBe("https://malicious-cdn.com");
      expect(v.blockedPathPresent).toBe(true);
      // Document path must drop query and fragment
      expect(v.documentPath).toBe("/app/create");
      expect(v.disposition).toBe("report");
      expect(v.sourceFileOrigin).toBe("https://sameface.ai");
      expect(v.lineNumber).toBe(42);
      expect(v.columnNumber).toBe(15);
      expect(v.browserFamily).toBe("Chrome");
      // Sample is capped at 40 chars and scrubbed
      expect(v.sample).toBeTruthy();
      expect(v.sample?.length).toBeLessThanOrEqual(40);
    });

    it("parses W3C Reporting API array format correctly", () => {
      const reportingApiPayload = [
        {
          type: "csp-violation",
          url: "https://sameface.ai/pricing",
          body: {
            effectiveDirective: "connect-src",
            blockedURL: "https://unauthorized-analytics.com/event",
            disposition: "report",
            statusCode: 200,
          },
        },
      ];

      const violations = parseAndNormalizeCspPayload(
        reportingApiPayload,
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15"
      );

      expect(violations.length).toBe(1);
      const v = violations[0];
      expect(v.directive).toBe("connect-src");
      expect(v.blockedOrigin).toBe("https://unauthorized-analytics.com");
      expect(v.documentPath).toBe("/pricing");
      expect(v.browserFamily).toBe("Safari");
      // Connect-src does NOT preserve script sample
      expect(v.sample).toBeUndefined();
    });

    it("ignores browser extension noise completely", () => {
      const extensionPayload = {
        "csp-report": {
          "document-uri": "https://sameface.ai/app",
          "effective-directive": "script-src",
          "blocked-uri": "chrome-extension://abcdefghijklmnopqrstuvwxyz/inject.js",
          "source-file": "chrome-extension://abcdefghijklmnopqrstuvwxyz/inject.js",
        },
      };

      const violations = parseAndNormalizeCspPayload(extensionPayload);
      expect(violations.length).toBe(0);

      const mozPayload = {
        "csp-report": {
          "document-uri": "https://sameface.ai/app",
          "effective-directive": "script-src",
          "blocked-uri": "moz-extension://12345/page.js",
        },
      };
      expect(parseAndNormalizeCspPayload(mozPayload).length).toBe(0);

      const maskedPayload = {
        "csp-report": {
          "document-uri": "https://sameface.ai/app",
          "effective-directive": "script-src",
          "blocked-uri": "webkit-masked-url://hidden/file.js",
        },
      };
      expect(parseAndNormalizeCspPayload(maskedPayload).length).toBe(0);
    });

    it("normalizes coarse browser family correctly", () => {
      expect(extractBrowserFamily("Mozilla/5.0 Chrome/120.0")).toBe("Chrome");
      expect(extractBrowserFamily("Mozilla/5.0 Edg/120.0")).toBe("Edge");
      expect(extractBrowserFamily("Mozilla/5.0 Version/17.0 Safari/605")).toBe("Safari");
      expect(extractBrowserFamily("Mozilla/5.0 Firefox/121.0")).toBe("Firefox");
      expect(extractBrowserFamily("curl/7.68.0")).toBe("Other");
      expect(extractBrowserFamily(null)).toBe("Other");
    });
  });

  describe("Deduplication & 60-Second Window Aggregation", () => {
    it("deduplicates identical reports and increments count", () => {
      const v = {
        directive: "script-src",
        blockedOrigin: "https://evil.com",
        blockedPathPresent: true,
        documentPath: "/app",
        disposition: "report" as const,
        browserFamily: "Chrome",
        count: 1,
      };

      const first = recordViolation(v);
      expect(first.isNew).toBe(true);
      expect(first.currentCount).toBe(1);

      const second = recordViolation(v);
      expect(second.isNew).toBe(false);
      expect(second.currentCount).toBe(2);

      const third = recordViolation(v);
      expect(third.isNew).toBe(false);
      expect(third.currentCount).toBe(3);

      // Force flush returns aggregated summary with count: 3
      const flushed = flushAggregatedViolations(true);
      expect(flushed.length).toBe(1);
      expect(flushed[0].count).toBe(3);
    });
  });

  describe("Rate Limiting", () => {
    it("permits requests within quota and throttles beyond MAX_REPORTS_PER_MINUTE_PER_IP", () => {
      const testIp = "192.168.1.50";

      for (let i = 0; i < MAX_REPORTS_PER_MINUTE_PER_IP; i++) {
        expect(checkCspRateLimit(testIp).allowed).toBe(true);
      }

      // Exceeded
      expect(checkCspRateLimit(testIp).allowed).toBe(false);

      // Other IP is unaffected
      expect(checkCspRateLimit("192.168.1.51").allowed).toBe(true);
    });
  });

  describe("Route Handler POST /api/csp-report End-to-End", () => {
    function createPostRequest(body: string, contentType = "application/csp-report"): NextRequest {
      return new NextRequest("http://localhost:3000/api/csp-report", {
        method: "POST",
        headers: {
          "content-type": contentType,
          "content-length": String(body.length),
          "x-forwarded-for": "10.0.0.1",
          "user-agent": "Mozilla/5.0 Chrome/120.0",
        },
        body,
      });
    }

    it("returns 204 No Content on valid legacy CSP report", async () => {
      const body = JSON.stringify({
        "csp-report": {
          "document-uri": "https://sameface.ai/login",
          "effective-directive": "script-src",
          "blocked-uri": "https://tracker.com/pixel.js",
        },
      });

      const res = await POST(createPostRequest(body, "application/csp-report"));
      expect(res.status).toBe(204);
      expect(res.headers.get("Cache-Control")).toContain("no-store");
    });

    it("returns 204 No Content on valid Reporting API batch payload", async () => {
      const body = JSON.stringify([
        {
          type: "csp-violation",
          url: "https://sameface.ai/app",
          body: {
            effectiveDirective: "img-src",
            blockedURL: "https://insecure-image.com/pic.jpg",
          },
        },
      ]);

      const res = await POST(createPostRequest(body, "application/reports+json"));
      expect(res.status).toBe(204);
    });

    it("rejects bodies over 10 KB with status 400", async () => {
      const largeData = "x".repeat(MAX_BODY_BYTES + 100);
      const body = JSON.stringify({ data: largeData });

      const res = await POST(createPostRequest(body));
      expect(res.status).toBe(400);
    });

    it("rejects malformed JSON with status 400 and never throws", async () => {
      const malformedBody = "{ invalid json string ";
      const res = await POST(createPostRequest(malformedBody));
      expect(res.status).toBe(400);
    });

    it("rejects unsupported Content-Types with status 400", async () => {
      const body = JSON.stringify({ test: 1 });
      const res = await POST(createPostRequest(body, "text/plain"));
      expect(res.status).toBe(400);
    });

    it("rejects non-POST HTTP methods with status 405 and Allow: POST", async () => {
      const getRes = await GET();
      expect(getRes.status).toBe(405);
      expect(getRes.headers.get("Allow")).toBe("POST");

      const putRes = await PUT();
      expect(putRes.status).toBe(405);

      const deleteRes = await DELETE();
      expect(deleteRes.status).toBe(405);
    });
  });
});
