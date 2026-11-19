import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Logger } from "../logger";
import { runWithContext, getTraceId } from "../context";
import { formatTraceparent, parseTraceparent, getOrCreateTrace } from "../trace";
import { hashId, _resetSaltForTest } from "../hash";

describe("Logger & Tracing Engine Tests", () => {
  let stdoutChunks: string[] = [];
  const originalWrite = process.stdout.write;

  beforeEach(() => {
    stdoutChunks = [];
    process.stdout.write = ((chunk: any) => {
      stdoutChunks.push(String(chunk));
      return true;
    }) as any;
  });

  afterEach(() => {
    process.stdout.write = originalWrite;
  });

  describe("hashId stability & salt sensitivity", () => {
    it("produces stable 16-hex output for the same input and salt", () => {
      _resetSaltForTest("test_salt_alpha_123");
      const hash1 = hashId("user_sameface_42");
      const hash2 = hashId("user_sameface_42");

      expect(hash1).toBe(hash2);
      expect(hash1).toHaveLength(16);
      expect(/^[0-9a-f]{16}$/.test(hash1)).toBe(true);
    });

    it("produces completely different outputs with different salts", () => {
      _resetSaltForTest("test_salt_alpha_123");
      const hashA = hashId("user_sameface_42");

      _resetSaltForTest("test_salt_beta_456");
      const hashB = hashId("user_sameface_42");

      expect(hashA).not.toBe(hashB);
    });

    it("handles empty or falsy values gracefully without throwing", () => {
      expect(hashId("")).toBe("anon");
    });
  });

  describe("W3C traceparent support", () => {
    it("parses valid W3C traceparent headers correctly", () => {
      const header = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01";
      const parsed = parseTraceparent(header);

      expect(parsed).not.toBeNull();
      expect(parsed?.traceId).toBe("4bf92f3577b34da6a3ce929d0e0e4736");
      expect(parsed?.spanId).toBe("00f067aa0ba902b7");
      expect(parsed?.sampled).toBe(true);
    });

    it("rejects invalid, malformed, or all-zero headers", () => {
      expect(parseTraceparent("invalid-header")).toBeNull();
      expect(parseTraceparent("00-00000000000000000000000000000000-0000000000000000-01")).toBeNull();
      expect(parseTraceparent("")).toBeNull();
      expect(parseTraceparent(null)).toBeNull();
    });

    it("formats valid W3C traceparent header strings", () => {
      const formatted = formatTraceparent("4bf92f3577b34da6a3ce929d0e0e4736", "00f067aa0ba902b7", true);
      expect(formatted).toBe("00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01");
    });
  });

  describe("AsyncLocalStorage Context & Trace Propagation", () => {
    it("binds context and makes traceId available to getTraceId", () => {
      const testTraceId = "11223344556677889900aabbccddeeff";
      const testSpanId = "1122334455667788";

      runWithContext({ traceId: testTraceId, spanId: testSpanId, jobId: "job_xyz" }, () => {
        expect(getTraceId()).toBe(testTraceId);
      });
    });

    it("automatically includes active context in emitted log lines", () => {
      const testTraceId = "aabbccddeeff00112233445566778899";
      const testSpanId = "aabbccddeeff0011";

      const logger = new Logger();
      runWithContext(
        {
          traceId: testTraceId,
          spanId: testSpanId,
          jobId: "job_render_404",
          workspaceId: "ws_acme",
        },
        () => {
          logger.info("job.step.started", { step: "render", attempt: 1 });
        }
      );

      expect(stdoutChunks.length).toBeGreaterThan(0);
      const lastLine = stdoutChunks[stdoutChunks.length - 1];
      // In dev mode or json mode, traceId is present
      expect(lastLine).toContain(testTraceId.slice(0, 8));
    });
  });

  describe("Never-throw guarantee & safety limits", () => {
    it("never throws when logging invalid, circular, or throw-on-access objects", () => {
      const logger = new Logger();
      const faultyObj: any = {};
      Object.defineProperty(faultyObj, "boom", {
        get() {
          throw new Error("Explosion on getter access");
        },
      });

      expect(() => {
        logger.error("system.health.checked", {
          circular: faultyObj,
          sym: Symbol("test"),
          big: BigInt(12345),
        });
      }).not.toThrow();
    });

    it("measures execution time and rethrows errors in logger.time", async () => {
      const logger = new Logger();

      // Successful timing
      const result = await logger.time("credits.reserve.started", async () => {
        await new Promise((r) => setTimeout(r, 20));
        return { reserved: 50 };
      });
      expect(result.reserved).toBe(50);

      // Error timing
      await expect(
        logger.time("job.step.started", async () => {
          throw new Error("Provider rate limit reached");
        })
      ).rejects.toThrow("Provider rate limit reached");
    });

    it("creates child loggers with bound fields", () => {
      const logger = new Logger();
      const child = logger.child({ module: "credits", component: "ledger" });

      expect(() => {
        child.info("credits.reserve.success", { amount: 100 });
      }).not.toThrow();
    });
  });
});
