/**
 * Unit tests for POST /api/auth/session route handler.
 *
 * Verifies:
 *  - 429 rate limit response with Retry-After: 60 header
 *  - 400 bad request on invalid JSON or missing idToken
 *  - 401 on invalid, revoked, or stale tokens
 *  - 403 when user account is deleted (ACCOUNT_DELETED) + cookie WITHHELD
 *  - 422 on schema/input validation errors + cookie WITHHELD
 *  - 503 on provisioning failure + cookie WITHHELD
 *  - 200 on success + session cookie set
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// ── Hoisted mocks ─────────────────────────────────────────────────────────────

const { mockAdminAuth, mockCookieStore, state } = vi.hoisted(() => ({
  mockAdminAuth: {
    verifyIdToken: vi.fn(),
    createSessionCookie: vi.fn(),
  },
  mockCookieStore: {
    set: vi.fn(),
    get: vi.fn(),
    delete: vi.fn(),
  },
  state: {
    rateLimiterAllowed: true,
    mockProvisionError: null as Error | null,
    mockProvisionResult: {
      userId: "user_123",
      workspaceId: "ws_user_123",
      created: true,
      trialGranted: true,
      isNewUser: true,
    },
  },
}));

vi.mock("server-only", () => ({}));

vi.mock("next/headers", () => ({
  cookies: async () => mockCookieStore,
}));

vi.mock("@/lib/firebase/admin", () => ({
  getAdminAuth: () => mockAdminAuth,
}));

vi.mock("@/server/auth/rate-limiter", () => ({
  ipRateLimiter: {
    allow: () => state.rateLimiterAllowed,
  },
}));

vi.mock("@/server/auth/provision", async () => {
  const actual = await vi.importActual<typeof import("@/server/auth/provision")>(
    "@/server/auth/provision"
  );
  return {
    ...actual,
    ensureUserProvisioned: vi.fn(async () => {
      if (state.mockProvisionError) throw state.mockProvisionError;
      return state.mockProvisionResult;
    }),
    ensureTrialGrant: vi.fn().mockResolvedValue(true),
  };
});

// Import route handler after mocks
import { POST } from "@/app/api/auth/session/route";
import { ProvisionError } from "@/server/auth/provision";

function createRequest(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost:3000/api/auth/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": "203.0.113.195",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  state.rateLimiterAllowed = true;
  state.mockProvisionError = null;
  state.mockProvisionResult = {
    userId: "user_123",
    workspaceId: "ws_user_123",
    created: true,
    trialGranted: true,
    isNewUser: true,
  };
  mockAdminAuth.verifyIdToken.mockResolvedValue({
    uid: "user_123",
    email: "test@example.com",
    email_verified: true,
    auth_time: Math.floor(Date.now() / 1000),
    firebase: { sign_in_provider: "google" },
  });
  mockAdminAuth.createSessionCookie.mockResolvedValue("mock_session_cookie_token");
});

describe("POST /api/auth/session", () => {
  it("returns 429 with Retry-After: 60 header when rate limited", async () => {
    state.rateLimiterAllowed = false;
    const req = createRequest({ idToken: "valid_id_token" });
    const res = await POST(req);

    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("60");
    const json = await res.json();
    expect(json.error).toBe("RATE_LIMITED");
    expect(mockCookieStore.set).not.toHaveBeenCalled();
  });

  it("returns 400 when idToken is missing", async () => {
    const req = createRequest({});
    const res = await POST(req);

    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("BAD_REQUEST");
    expect(mockCookieStore.set).not.toHaveBeenCalled();
  });

  it("returns 401 when token verification fails", async () => {
    mockAdminAuth.verifyIdToken.mockRejectedValue(new Error("Firebase token error"));
    const req = createRequest({ idToken: "bad_token" });
    const res = await POST(req);

    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error).toBe("INVALID_TOKEN");
    expect(mockCookieStore.set).not.toHaveBeenCalled();
  });

  it("returns 401 STALE_TOKEN when auth_time is older than 5 minutes", async () => {
    const sixMinutesAgo = Math.floor(Date.now() / 1000) - 360;
    mockAdminAuth.verifyIdToken.mockResolvedValue({
      uid: "user_123",
      email: "test@example.com",
      auth_time: sixMinutesAgo,
    });

    const req = createRequest({ idToken: "stale_token" });
    const res = await POST(req);

    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error).toBe("STALE_TOKEN");
    expect(mockCookieStore.set).not.toHaveBeenCalled();
  });

  it("returns 403 ACCOUNT_DELETED and WITHHOLDS session cookie when user is deleted", async () => {
    state.mockProvisionError = new ProvisionError("ACCOUNT_DELETED", "Account is deleted", {
      status: 403,
    });

    const req = createRequest({ idToken: "valid_token" });
    const res = await POST(req);

    expect(res.status).toBe(403);
    const json = await res.json();
    expect(json.error).toBe("ACCOUNT_DELETED");
    expect(mockCookieStore.set).not.toHaveBeenCalled();
    expect(mockAdminAuth.createSessionCookie).not.toHaveBeenCalled();
  });

  it("returns 422 INVALID_INPUT and WITHHOLDS session cookie on validation failure", async () => {
    state.mockProvisionError = new ProvisionError("INVALID_INPUT", "Invalid uid", {
      status: 422,
    });

    const req = createRequest({ idToken: "valid_token" });
    const res = await POST(req);

    expect(res.status).toBe(422);
    const json = await res.json();
    expect(json.error).toBe("INVALID_INPUT");
    expect(mockCookieStore.set).not.toHaveBeenCalled();
    expect(mockAdminAuth.createSessionCookie).not.toHaveBeenCalled();
  });

  it("returns 503 PROVISIONING_FAILED (retryable) and WITHHOLDS cookie on transient error", async () => {
    state.mockProvisionError = new ProvisionError("TRANSACTION_FAILED", "Firestore contention", {
      status: 503,
      retryable: true,
    });

    const req = createRequest({ idToken: "valid_token" });
    const res = await POST(req);

    expect(res.status).toBe(503);
    const json = await res.json();
    expect(json.error).toBe("PROVISIONING_FAILED");
    expect(json.retryable).toBe(true);
    expect(mockCookieStore.set).not.toHaveBeenCalled();
    expect(mockAdminAuth.createSessionCookie).not.toHaveBeenCalled();
  });

  it("returns 200 and SETS session cookie when provisioning succeeds", async () => {
    const req = createRequest({ idToken: "valid_token" });
    const res = await POST(req);

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.ok).toBe(true);
    expect(json.isNewUser).toBe(true);

    // Session cookie created & set
    expect(mockAdminAuth.createSessionCookie).toHaveBeenCalledWith("valid_token", {
      expiresIn: 5 * 24 * 60 * 60 * 1000,
    });
    expect(mockCookieStore.set).toHaveBeenCalledWith(
      "__sf_session",
      "mock_session_cookie_token",
      expect.objectContaining({
        httpOnly: true,
        path: "/",
      })
    );
  });
});
