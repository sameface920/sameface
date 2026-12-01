import { describe, it, expect } from "vitest";
import { scrub, scrubToJSON, scrubString, serializeError, addSensitiveKeys } from "../scrub";

describe("PII Scrubber Unit Tests", () => {
  describe("Key-based redaction", () => {
    it("redacts exact sensitive keys to [redacted]", () => {
      const input = {
        password: "SuperSecretPassword123!",
        secret: "app_secret_abc123",
        token: "tok_visa_4242",
        authorization: "Bearer my-secret-token",
        cookie: "session_id=12345",
        apiKey: "api_key_xyz",
        idToken: "id_token_123",
        email: "alice@company.com",
        phone: "+1-555-555-0199",
        name: "Alice Smith",
        displayName: "Alice",
      };

      const result = scrub(input) as Record<string, string>;

      for (const [key, val] of Object.entries(result)) {
        expect(val).toBe("[redacted]");
      }
    });

    it("redacts content-like keys with length and hash marker", () => {
      const input = {
        prompt: "A cinematic portrait of a neon cyborg",
        script: "Scene 1: Enter character",
        content: "Draft article about AI safety",
        body: "Payload body text",
        description: "Full character backstory",
      };

      const result = scrub(input) as Record<string, string>;

      expect(result.prompt).toMatch(/^\[redacted:len=\d+,h=[0-9a-f]{8}\]$/);
      expect(result.script).toMatch(/^\[redacted:len=\d+,h=[0-9a-f]{8}\]$/);
      expect(result.content).toMatch(/^\[redacted:len=\d+,h=[0-9a-f]{8}\]$/);
      // Repeated content yields the same hash
      const result2 = scrub({ prompt: "A cinematic portrait of a neon cyborg" }) as Record<string, string>;
      expect(result.prompt).toBe(result2.prompt);
    });

    it("supports adding extra sensitive keys via addSensitiveKeys", () => {
      addSensitiveKeys(["customGovId", "taxIdentifier"]);
      const input = {
        customGovId: "987-65-4321",
        taxIdentifier: "TX-9999",
      };
      const result = scrub(input) as Record<string, string>;
      expect(result.customGovId).toBe("[redacted]");
      expect(result.taxIdentifier).toBe("[redacted]");
    });
  });

  describe("Value-based redaction (wherever they appear)", () => {
    it("scrubs email addresses from arbitrary text", () => {
      const text = "Contact the user at alice.developer+test@sameface.ai for details";
      expect(scrubString(text)).toBe("Contact the user at [email] for details");
    });

    it("scrubs JWT tokens", () => {
      const jwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4ifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
      expect(scrubString(`User session token is ${jwt}`)).toBe("User session token is [jwt]");
    });

    it("scrubs Bearer tokens", () => {
      expect(scrubString("Header: Bearer ya29.a0AfH6SMD_very_long_secret_bearer_token_string_here"))
        .toBe("Header: [bearer]");
    });

    it("scrubs Stripe secret, publishable, and webhook keys", () => {
      expect(scrubString("Stripe sk: sk_live_51MzABCDEFGHIJKLM1234567890")).toContain("[stripe-key]");
      expect(scrubString("Stripe pk: pk_test_51MzABCDEFGHIJKLM1234567890")).toContain("[stripe-key]");
      expect(scrubString("Stripe webhook: whsec_abc123def456ghi789jkl012")).toContain("[stripe-key]");
    });

    it("scrubs Firebase / Google API keys", () => {
      expect(scrubString("Firebase key AIzaSyD9xYZ1234567890123456789012345678 in config"))
        .toBe("Firebase key [google-api-key] in config");
    });

    it("scrubs valid credit card numbers using Luhn check while ignoring non-card numbers", () => {
      // Valid Luhn test card (4242 4242 4242 4242)
      expect(scrubString("Customer charged card 4242 4242 4242 4242 successfully"))
        .toBe("Customer charged card [card] successfully");

      // Invalid card numbers are not falsely scrubbed as cards
      expect(scrubString("Tracking code 1234 5678 9012 3456"))
        .toBe("Tracking code 1234 5678 9012 3456");
    });

    it("scrubs phone numbers", () => {
      expect(scrubString("Call support at +1 (555) 234-5678 today"))
        .toContain("[phone]");
    });

    it("scrubs signed URL query strings while preserving the pathname", () => {
      const signedUrl = "https://storage.googleapis.com/sameface-avatars/gen_123.webp?X-Goog-Signature=abcdef123456&Expires=1700000000";
      expect(scrubString(signedUrl)).toBe("https://storage.googleapis.com/sameface-avatars/gen_123.webp?[url-query-removed]");
    });

    it("truncates IPv4 to drop the last octet and IPv6 to 48 bits", () => {
      expect(scrubString("Client connected from 192.168.1.105")).toBe("Client connected from 192.168.1.xxx");
      expect(scrubString("IPv6 address 2001:0db8:85a3:0000:0000:8a2e:0370:7334"))
        .toBe("IPv6 address 2001:0db8:85a3::[ip6-truncated]");
    });
  });

  describe("Complex objects, nesting & preservation of operational metadata", () => {
    it("preserves non-sensitive operational fields while deeply scrubbing sensitive values", () => {
      const input = {
        jobId: "job_998877",
        step: "render",
        provider: "replicate",
        attempt: 2,
        durationMs: 412,
        costUnits: 10,
        outcome: "success",
        headers: {
          "user-agent": "Mozilla/5.0",
          authorization: "Bearer secret_jwt_token_here_with_many_chars_12345",
          cookie: "session=xyz123",
        },
        user: {
          email: "charlie@acme.com",
          apiKey: "sk_test_51Mz0000000000000",
        },
      };

      const result = scrub(input) as any;

      // Preserved operational fields
      expect(result.jobId).toBe("job_998877");
      expect(result.step).toBe("render");
      expect(result.provider).toBe("replicate");
      expect(result.attempt).toBe(2);
      expect(result.durationMs).toBe(412);
      expect(result.costUnits).toBe(10);
      expect(result.outcome).toBe("success");

      // Scrubbed sensitive fields
      expect(result.headers.authorization).toBe("[redacted]");
      expect(result.headers.cookie).toBe("[redacted]");
      expect(result.user.email).toBe("[redacted]");
      expect(result.user.apiKey).toBe("[redacted]");
    });

    it("handles circular references without throwing", () => {
      const obj: any = { name: "Root" };
      obj.self = obj;

      const result = scrub(obj) as any;
      expect(result.self).toBe("[circular]");
    });

    it("respects max depth limits", () => {
      const deeplyNested = {
        l1: { l2: { l3: { l4: { l5: { l6: { l7: "too deep" } } } } } },
      };
      const result = scrub(deeplyNested) as any;
      expect(result.l1.l2.l3.l4.l5.l6).toBe("[depth-limit]");
    });

    it("handles arrays and caps array length", () => {
      const array = Array.from({ length: 30 }, (_, i) => `item_${i}`);
      const result = scrub(array) as any[];
      expect(result.length).toBe(21); // 20 items + 1 truncated indicator
      expect(result[20]).toContain("more items");
    });

    it("truncates very long strings", () => {
      const longString = "A".repeat(800);
      const result = scrub(longString) as string;
      expect(result.length).toBeLessThan(600);
      expect(result).toContain("[truncated:800]");
    });

    it("handles BigInt, Symbol, Buffers, and Functions safely", () => {
      const input = {
        big: BigInt(9007199254740991),
        sym: Symbol("testSymbol"),
        fn: () => "hello",
        buf: Buffer.from("hello world"),
      };
      const result = scrub(input) as any;
      expect(result.big).toBe("[BigInt:9007199254740991]");
      expect(result.sym).toBe("[Symbol:testSymbol]");
      expect(result.fn).toBe("[function]");
      expect(result.buf).toContain("[Buffer:");
    });
  });

  describe("Error Serialization", () => {
    it("serializes errors with scrubbed message, limited stack, and cause chain", () => {
      const rootCause = new Error("Database timeout at db-cluster-1.internal:5432");
      const middleErr = new Error("Failed to reserve credits for user bob@example.com", { cause: rootCause });
      const topErr = new Error("Job execution aborted", { cause: middleErr });

      const serialized = serializeError(topErr) as any;
      expect(serialized.name).toBe("Error");
      expect(serialized.message).toBe("Job execution aborted");
      expect(serialized.cause).toBeDefined();
      expect(serialized.cause.message).toBe("Failed to reserve credits for user [email]");
      expect(serialized.cause.cause).toBeDefined();
    });

    it("does not serialize Axios request/response payloads", () => {
      const axiosLikeError = new Error("Request failed with status code 401") as any;
      axiosLikeError.response = {
        status: 401,
        data: { secretLeak: "super_secret_response_body" },
        headers: { authorization: "Bearer secret_token" },
      };
      axiosLikeError.config = {
        url: "https://api.stripe.com/v1/charges?key=secret_in_url",
        headers: { "x-api-key": "secret" },
        data: { creditCard: "4242 4242 4242 4242" },
      };

      const serialized = serializeError(axiosLikeError) as any;
      expect(serialized.code).toBe("401");
      expect(serialized.requestPath).toBe("/v1/charges");
      // Must not contain response body or config body
      const json = JSON.stringify(serialized);
      expect(json).not.toContain("super_secret_response_body");
      expect(json).not.toContain("secret_in_url");
    });
  });

  describe("Size limit and JSON output", () => {
    it("scrubToJSON caps oversized payloads under 8 KB", () => {
      const hugeObject: Record<string, string> = {};
      for (let i = 0; i < 40; i++) {
        hugeObject[`field_${i}`] = "x".repeat(300);
      }
      const json = scrubToJSON(hugeObject);
      expect(Buffer.byteLength(json, "utf8")).toBeLessThanOrEqual(8192);
    });
  });
});
