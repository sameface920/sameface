/**
 * Unit tests for server-only structured logger.
 *
 * Verifies:
 *  - hashUid determinism and privacy
 *  - JSON structured output format
 *  - Zero-PII: redaction of emails, IPs, tokens, passwords
 *  - Proper console stream usage (log, warn, error)
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("server-only", () => ({}));

import { logger, hashUid } from "@/server/logging/logger";

describe("hashUid", () => {
  it("returns a 16-char hex string for valid uid", () => {
    const hash = hashUid("user_12345");
    expect(hash).toBeDefined();
    expect(hash).toHaveLength(16);
    expect(/^[0-9a-f]{16}$/.test(hash!)).toBe(true);
  });

  it("is deterministic for the same uid", () => {
    expect(hashUid("user_same")).toBe(hashUid("user_same"));
  });

  it("produces distinct hashes for distinct uids", () => {
    expect(hashUid("user_alice")).not.toBe(hashUid("user_bob"));
  });

  it("returns undefined for null or undefined", () => {
    expect(hashUid(null)).toBeUndefined();
    expect(hashUid(undefined)).toBeUndefined();
  });
});

describe("logger structured JSON and zero-PII guarantees", () => {
  let logSpy: ReturnType<typeof vi.spyOn>;
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("emits valid JSON with event, timestamp, traceId, and hashedUid", () => {
    logger.info({
      event: "auth.provision.created",
      uid: "user_test",
      traceId: "trace_abc",
      durationMs: 42,
      isNewUser: true,
    });

    expect(logSpy).toHaveBeenCalledTimes(1);
    const raw = logSpy.mock.calls[0]![0] as string;
    const parsed = JSON.parse(raw);

    expect(parsed.level).toBe("info");
    expect(parsed.event).toBe("auth.provision.created");
    expect(parsed.traceId).toBe("trace_abc");
    expect(parsed.hashedUid).toBe(hashUid("user_test"));
    expect(parsed.durationMs).toBe(42);
    expect(parsed.isNewUser).toBe(true);
    expect(parsed.timestamp).toBeDefined();
    // Raw UID is NOT logged
    expect(raw).not.toContain("user_test");
  });

  it("redacts sensitive keys (email, clientIp, idToken, password, sessionCookie)", () => {
    logger.info({
      event: "auth.provision.test",
      email: "secret@example.com",
      clientIp: "203.0.113.1",
      idToken: "ey...token",
      password: "my-password",
      sessionCookie: "cookie-secret",
    });

    expect(logSpy).toHaveBeenCalledTimes(1);
    const raw = logSpy.mock.calls[0]![0] as string;
    const parsed = JSON.parse(raw);

    expect(parsed.email).toBe("[REDACTED]");
    expect(parsed.clientIp).toBe("[REDACTED]");
    expect(parsed.idToken).toBe("[REDACTED]");
    expect(parsed.password).toBe("[REDACTED]");
    expect(parsed.sessionCookie).toBe("[REDACTED]");

    expect(raw).not.toContain("secret@example.com");
    expect(raw).not.toContain("203.0.113.1");
    expect(raw).not.toContain("my-password");
  });

  it("redacts email addresses found in arbitrary string values", () => {
    logger.warn({
      event: "auth.warn",
      details: "User user_hidden@domain.com failed check",
    });

    expect(warnSpy).toHaveBeenCalledTimes(1);
    const raw = warnSpy.mock.calls[0]![0] as string;
    const parsed = JSON.parse(raw);

    expect(parsed.details).toBe("[REDACTED_EMAIL]");
    expect(raw).not.toContain("user_hidden@domain.com");
  });

  it("routes error level to console.error", () => {
    logger.error({
      event: "auth.provision.failed",
      errorCode: "TRANSACTION_FAILED",
      error: "Contention",
    });

    expect(errorSpy).toHaveBeenCalledTimes(1);
    const raw = errorSpy.mock.calls[0]![0] as string;
    const parsed = JSON.parse(raw);

    expect(parsed.level).toBe("error");
    expect(parsed.errorCode).toBe("TRANSACTION_FAILED");
  });
});
