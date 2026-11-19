import * as Sentry from "@sentry/nextjs";
import { hashUserId } from "./sentry-privacy";

export interface SentryUserPayload {
  uid: string;
  workspaceId?: string;
  plan?: string;
}

/**
 * Sets the Sentry user context strictly with a hashed user ID (SHA-256 + salt).
 * Never attaches raw email or PII. Sets workspaceId and plan as tags.
 */
export function setSentryUserContext(payload: SentryUserPayload | null) {
  if (!payload || !payload.uid) {
    Sentry.setUser(null);
    return;
  }

  // Strictly set hashed ID only
  Sentry.setUser({
    id: hashUserId(payload.uid),
  });

  if (payload.workspaceId) {
    Sentry.setTag("workspaceId", hashUserId(payload.workspaceId));
  }

  if (payload.plan) {
    Sentry.setTag("plan", payload.plan);
  }
}
