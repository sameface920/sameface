// ─────────────────────────────────────────────────────────────
// POST /api/csp-report
// Violation report ingestion endpoint.
// Accepts application/csp-report, application/reports+json, and application/json.
// Strips all PII, rate limits, ignores extension noise, and returns 204 No Content.
// ─────────────────────────────────────────────────────────────

import { NextRequest, NextResponse } from "next/server";
import {
  MAX_BODY_BYTES,
  checkCspRateLimit,
  parseAndNormalizeCspPayload,
  recordViolation,
} from "@/lib/security/csp-report-handler";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "X-Robots-Tag": "noindex, nofollow",
};

export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    // 1. IP extraction & rate limit check
    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";

    const { allowed } = checkCspRateLimit(ip);
    if (!allowed) {
      // Silently return 204 or 429 when rate limited to prevent leaking rate limit state
      return new NextResponse(null, { status: 204, headers: NO_STORE_HEADERS });
    }

    // 2. Validate Content-Type
    const contentType = request.headers.get("content-type") || "";
    const isSupported =
      contentType.includes("application/csp-report") ||
      contentType.includes("application/reports+json") ||
      contentType.includes("application/json");

    if (!isSupported) {
      return new NextResponse(null, { status: 400, headers: NO_STORE_HEADERS });
    }

    // 3. Size limit check (reject bodies > 10 KB)
    const contentLength = request.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > MAX_BODY_BYTES) {
      return new NextResponse(null, { status: 400, headers: NO_STORE_HEADERS });
    }

    // 4. Safe body reading with size cap
    const rawText = await request.text();
    if (!rawText || rawText.length === 0) {
      return new NextResponse(null, { status: 400, headers: NO_STORE_HEADERS });
    }

    if (rawText.length > MAX_BODY_BYTES) {
      return new NextResponse(null, { status: 400, headers: NO_STORE_HEADERS });
    }

    // 5. Parse JSON safely (never throw, never echo input)
    let parsedBody: unknown;
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      return new NextResponse(null, { status: 400, headers: NO_STORE_HEADERS });
    }

    if (!parsedBody || typeof parsedBody !== "object") {
      return new NextResponse(null, { status: 400, headers: NO_STORE_HEADERS });
    }

    // 6. Normalize and record violations
    const userAgent = request.headers.get("user-agent");
    const violations = parseAndNormalizeCspPayload(parsedBody, userAgent);

    for (const v of violations) {
      recordViolation(v);
    }

    // 7. Success: Always return 204 No Content
    return new NextResponse(null, {
      status: 204,
      headers: NO_STORE_HEADERS,
    });
  } catch {
    // Top-level fallback: never throw or leak stack trace
    return new NextResponse(null, { status: 400, headers: NO_STORE_HEADERS });
  }
}

// Reject all non-POST methods with 405 Method Not Allowed
export async function GET(): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 405,
    headers: { ...NO_STORE_HEADERS, Allow: "POST" },
  });
}

export async function PUT(): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 405,
    headers: { ...NO_STORE_HEADERS, Allow: "POST" },
  });
}

export async function DELETE(): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 405,
    headers: { ...NO_STORE_HEADERS, Allow: "POST" },
  });
}
