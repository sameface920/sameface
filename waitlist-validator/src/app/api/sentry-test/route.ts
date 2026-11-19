import { NextResponse } from "next/server";
import * as Sentry from "@sentry/nextjs";

/**
 * Dev and staging only Sentry test endpoint.
 * Returns 404 in production mode to ensure test routes are never exposed publicly.
 */
export async function GET(req: Request) {
  const isProd =
    process.env.NODE_ENV === "production" ||
    process.env.NEXT_PUBLIC_APP_ENV === "production";

  if (isProd) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  if (type === "uncaught") {
    // Deliberate uncaught server error for Sentry testing
    throw new Error("Sentry Test: Uncaught Server Exception in API route (/api/sentry-test)");
  }

  if (type === "handled") {
    const error = new Error("Sentry Test: Handled Server Exception in API route");
    const eventId = Sentry.captureException(error, {
      tags: { test_type: "handled_server_route" },
    });
    return NextResponse.json({
      ok: true,
      message: "Handled error recorded in Sentry",
      eventId,
    });
  }

  if (type === "message") {
    const eventId = Sentry.captureMessage("Sentry Test: Informational server event", "info");
    return NextResponse.json({
      ok: true,
      message: "Message recorded in Sentry",
      eventId,
    });
  }

  return NextResponse.json({
    ok: true,
    availableTestTypes: ["uncaught", "handled", "message"],
    usage: "/api/sentry-test?type=uncaught",
  });
}
