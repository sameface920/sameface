// ─────────────────────────────────────────────────────────────
// GET /.well-known/security.txt
// RFC 9116 security vulnerability disclosure contact file.
// ─────────────────────────────────────────────────────────────

import { NextResponse } from "next/server";

export async function GET(): Promise<NextResponse> {
  const contact = process.env.SECURITY_CONTACT || "mailto:security@sameface.ai";
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://sameface.ai";

  // Expires exactly one year ahead from now
  const oneYearFromNow = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

  const body = [
    `Contact: ${contact}`,
    `Expires: ${oneYearFromNow}`,
    `Canonical: ${baseUrl}/.well-known/security.txt`,
    `Policy: ${baseUrl}/security`,
    `Preferred-Languages: en`,
    "",
  ].join("\n");

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
