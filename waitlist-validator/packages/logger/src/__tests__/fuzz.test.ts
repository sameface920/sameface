import { describe, it, expect } from "vitest";
import { scrubToJSON } from "../scrub";

const CANARIES = [
  "canary_user_email_secret@confidential.com",
  "sk_live_canary_secret_token_1234567890abcdef",
  "whsec_canary_webhook_secret_998877665544",
  "4242 4242 4242 4242",
  "https://storage.googleapis.com/canary-bucket/file.png?X-Goog-Signature=secret123&token=secret456",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjYW5hcnlfdXNlciJ9.5S50g8VlI7T6k1f",
  "AIzaSyCanaryGoogleApiKey12345678901234",
  "+1 (555) 999-8888",
];

// Pure pseudo-random generator seeded for reproducibility
function pseudoRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generate arbitrary nested JSON structures seeded randomly with canary strings.
 */
function generateRandomStructure(
  depth: number,
  maxDepth: number,
  rand: () => number,
  canary: string
): any {
  if (depth >= maxDepth || rand() < 0.35) {
    const choice = Math.floor(rand() * 5);
    switch (choice) {
      case 0:
        return canary;
      case 1:
        return `prefix_${canary}_suffix`;
      case 2:
        return { password: canary };
      case 3:
        return { email: canary };
      default:
        return Math.floor(rand() * 1000);
    }
  }

  if (rand() < 0.5) {
    // Array
    const len = Math.floor(rand() * 6) + 1;
    const arr = [];
    for (let i = 0; i < len; i++) {
      arr.push(generateRandomStructure(depth + 1, maxDepth, rand, canary));
    }
    return arr;
  } else {
    // Object
    const keyCount = Math.floor(rand() * 5) + 1;
    const obj: Record<string, any> = {};
    const keyNames = [
      "payload",
      "meta",
      "data",
      "token",
      "secret",
      "user",
      "details",
      "config",
      "prompt",
      "headers",
    ];

    for (let i = 0; i < keyCount; i++) {
      const key = keyNames[Math.floor(rand() * keyNames.length)] + `_${i}`;
      obj[key] = generateRandomStructure(depth + 1, maxDepth, rand, canary);
    }
    return obj;
  }
}

describe("PII Scrubber Property & Fuzz Tests", () => {
  it("never leaks canary values across 100 random deeply-nested structures", () => {
    const rand = pseudoRandom(1337);

    for (let iteration = 0; iteration < 100; iteration++) {
      const canary = CANARIES[iteration % CANARIES.length];
      const randomPayload = generateRandomStructure(0, 5, rand, canary);

      const serialized = scrubToJSON(randomPayload);

      // The raw canary string must NEVER appear in the serialized log line
      expect(serialized).not.toContain(canary);
    }
  });

  it("handles randomized object key names containing secret words", () => {
    const rand = pseudoRandom(42);
    const sensitiveWords = ["password", "token", "secret", "auth", "cookie", "apikey"];

    for (let i = 0; i < 50; i++) {
      const word = sensitiveWords[i % sensitiveWords.length];
      const key = `user_${word}_field`;
      const canary = "SECRET_CANARY_VALUE_999";

      const payload = {
        [key]: canary,
        nested: {
          [word.toUpperCase()]: canary,
        },
      };

      const serialized = scrubToJSON(payload);
      expect(serialized).not.toContain(canary);
    }
  });
});
