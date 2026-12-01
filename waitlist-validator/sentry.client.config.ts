// This file configures the initialization of Sentry on the client.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";
import {
  scrubEvent,
  scrubBreadcrumb,
  SENTRY_IGNORE_ERRORS,
  SENTRY_DENY_URLS,
} from "@/lib/sentry-privacy";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
const appEnv = process.env.NEXT_PUBLIC_APP_ENV || process.env.NODE_ENV || "development";
const isProduction = appEnv === "production";
const release = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_GIT_COMMIT_SHA || process.env.GITHUB_SHA || "local";

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: appEnv,
  release,

  // Privacy-first settings (cookies, auth headers, PII scrubbed in beforeSend/beforeBreadcrumb)
  beforeSend: scrubEvent,
  beforeBreadcrumb: scrubBreadcrumb,

  // Sampling: 0.1 in production, 1.0 in staging & development
  tracesSampleRate: isProduction ? 0.1 : 1.0,

  // Known noise filtering
  ignoreErrors: SENTRY_IGNORE_ERRORS,
  denyUrls: SENTRY_DENY_URLS,

  // Session Replay: only on error, strictly masked
  replaysOnErrorSampleRate: 1.0,
  replaysSessionSampleRate: 0.0,

  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      maskAllInputs: true,
      blockAllMedia: true,
    }),
  ],
});
