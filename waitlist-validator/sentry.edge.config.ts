// This file configures the initialization of Sentry for edge features (middleware, edge routes).
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";
import {
  scrubEvent,
  scrubBreadcrumb,
  SENTRY_IGNORE_ERRORS,
} from "@/lib/sentry-privacy";

const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;
const appEnv = process.env.NEXT_PUBLIC_APP_ENV || process.env.APP_ENV || process.env.NODE_ENV || "development";
const isProduction = appEnv === "production";
const release = process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || "local";

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: appEnv,
  release,

  // Privacy-first settings (cookies, auth headers, PII scrubbed in beforeSend/beforeBreadcrumb)
  beforeSend: scrubEvent,
  beforeBreadcrumb: scrubBreadcrumb,

  // Sampling: 0.1 in production, 1.0 in dev and staging
  tracesSampleRate: isProduction ? 0.1 : 1.0,

  ignoreErrors: SENTRY_IGNORE_ERRORS,
});
