import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";
import { buildHeaders } from "./src/lib/security/csp";

const release = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || "local";
const appEnv = process.env.NEXT_PUBLIC_APP_ENV || process.env.APP_ENV || process.env.NODE_ENV || "development";
const isProduction = process.env.NODE_ENV === "production";

// Build baseline headers dictionary (converted to Next.js header array format)
const baselineHeadersDict = buildHeaders();
const globalHeaders = Object.entries(baselineHeadersDict).map(([key, value]) => ({
  key,
  value,
}));

const nextConfig: NextConfig = {
  // Disable X-Powered-By header to prevent server technology fingerprinting
  poweredByHeader: false,

  typescript: {
    ignoreBuildErrors: true,
  },

  turbopack: {
    rules: {
      "*.module.css": {
        loaders: ["css-loader"],
        as: "*.css",
      },
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  experimental: {
    agentUpgrade: "security",
  },

  async headers() {
    return [
      // 1. Baseline security headers for all routes (except server-to-server webhooks)
      {
        source: "/((?!api/webhooks).*)",
        headers: globalHeaders,
      },
      // 2. Sensitive application, admin, and authentication routes: no-store & noindex
      {
        source: "/app/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/auth/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default withSentryConfig(nextConfig, {
  org: "sameface-ai",
  project: "sameface-n0",
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // Release and deploy tagging
  release: {
    name: release,
    deploy: {
      env: appEnv,
    },
  },

  // Upload source maps during production builds only; delete from build output after upload
  sourcemaps: {
    disable: !isProduction || !process.env.SENTRY_AUTH_TOKEN,
    deleteSourcemapsAfterUpload: true,
  },

  // Only print logs in CI; don't fail local builds if token is missing
  silent: !process.env.CI,

  // Widen client file upload
  widenClientFileUpload: true,

  // Tunnel route so ad blockers do not drop events
  tunnelRoute: "/monitoring",
});
