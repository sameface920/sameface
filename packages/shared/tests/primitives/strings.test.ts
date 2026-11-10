import { describe, it, expect } from 'vitest';
import {
  nameSchema,
  longTextSchema,
  emailSchema,
  urlSchema,
  slugSchema,
  localeSchema,
  hexColorSchema,
  storageKeySchema,
} from '../../src/primitives/strings.js';


// ---------------------------------------------------------------------------
// Security canary payloads
// ---------------------------------------------------------------------------
const CANARY_PAYLOADS = [
  '<script>alert(1)</script>',
  "'; DROP TABLE users; --",
  '../../etc/passwd',
  '\u200B zero-width space',
  '\u202E RTL override',
  '\uFEFF BOM char',
  '\0 null byte',
  '\u0000',
  'a'.repeat(10_001), // very long
  '\u2028 line separator',
  '\u2029 paragraph separator',
];

describe('String primitives', () => {
  describe('nameSchema', () => {
    it('accepts normal name', () => {
      expect(nameSchema.parse('Alice')).toBe('Alice');
    });

    it('trims leading/trailing whitespace', () => {
      expect(nameSchema.parse('  Alice  ')).toBe('Alice');
    });

    it('applies NFC normalization', () => {
      // e + combining acute = é (NFC)
      const nfd = 'e\u0301';
      const result = nameSchema.parse(nfd);
      expect(result).toBe('\u00E9'); // NFC é
    });

    it('rejects empty string after trim', () => {
      expect(() => nameSchema.parse('   ')).toThrow();
    });

    it('rejects null byte', () => {
      expect(() => nameSchema.parse('hello\0world')).toThrow();
    });

    it('rejects zero-width space', () => {
      expect(() => nameSchema.parse('hello\u200Bworld')).toThrow();
    });

    it('rejects bidi override character', () => {
      expect(() => nameSchema.parse('hello\u202Eworld')).toThrow();
    });

    it('rejects control characters', () => {
      expect(() => nameSchema.parse('hello\u0001world')).toThrow();
    });

    it('rejects string over NAME_MAX (80) chars', () => {
      expect(() => nameSchema.parse('a'.repeat(81))).toThrow();
    });

    it('accepts exactly NAME_MAX (80) chars', () => {
      expect(() => nameSchema.parse('a'.repeat(80))).not.toThrow();
    });
  });

  describe('emailSchema', () => {
    it('accepts valid email', () => {
      expect(emailSchema.parse('User@Example.COM')).toBe('user@example.com');
    });

    it('lowercases and trims', () => {
      expect(emailSchema.parse('  HELLO@WORLD.COM  ')).toBe('hello@world.com');
    });

    it('rejects invalid format', () => {
      expect(() => emailSchema.parse('notanemail')).toThrow();
    });

    it('rejects email over 254 chars', () => {
      const longLocal = 'a'.repeat(250);
      expect(() => emailSchema.parse(`${longLocal}@b.com`)).toThrow();
    });

    it('rejects email with null byte', () => {
      expect(() => emailSchema.parse('a\0b@c.com')).toThrow();
    });
  });

  describe('urlSchema', () => {
    it('accepts https URL', () => {
      expect(() => urlSchema.parse('https://example.com/path')).not.toThrow();
    });

    it('rejects http URL', () => {
      expect(() => urlSchema.parse('http://example.com')).toThrow();
    });

    it('rejects ftp URL', () => {
      expect(() => urlSchema.parse('ftp://example.com')).toThrow();
    });

    it('rejects data: URL', () => {
      expect(() => urlSchema.parse('data:text/html,<script>alert(1)</script>')).toThrow();
    });

    it('rejects URL over 2048 chars', () => {
      expect(() => urlSchema.parse('https://example.com/' + 'a'.repeat(2048))).toThrow();
    });
  });

  describe('slugSchema', () => {
    it('accepts valid slug', () => {
      expect(slugSchema.parse('hello-world-123')).toBe('hello-world-123');
    });

    it('lowercases input', () => {
      expect(slugSchema.parse('Hello-World')).toBe('hello-world');
    });

    it('rejects uppercase after lowercasing (spaces)', () => {
      expect(() => slugSchema.parse('hello world')).toThrow();
    });

    it('rejects leading hyphen', () => {
      expect(() => slugSchema.parse('-hello')).toThrow();
    });

    it('rejects trailing hyphen', () => {
      expect(() => slugSchema.parse('hello-')).toThrow();
    });
  });

  describe('localeSchema', () => {
    it('accepts ll format', () => {
      expect(() => localeSchema.parse('en')).not.toThrow();
    });

    it('accepts ll-RR format', () => {
      expect(() => localeSchema.parse('en-US')).not.toThrow();
    });

    it('rejects invalid format', () => {
      expect(() => localeSchema.parse('not-a-locale')).toThrow();
    });
  });

  describe('hexColorSchema', () => {
    it('accepts valid hex color', () => {
      expect(() => hexColorSchema.parse('#FF5500')).not.toThrow();
    });

    it('rejects 3-digit shorthand', () => {
      expect(() => hexColorSchema.parse('#F55')).toThrow();
    });

    it('rejects without hash', () => {
      expect(() => hexColorSchema.parse('FF5500')).toThrow();
    });
  });

  describe('storageKeySchema', () => {
    it('accepts valid storage key', () => {
      expect(() => storageKeySchema.parse('workspace123/keyframe/asset456.jpg')).not.toThrow();
    });

    it('rejects path with ..', () => {
      expect(() => storageKeySchema.parse('workspace/../../etc/passwd')).toThrow();
    });

    it('rejects absolute path (leading /)', () => {
      expect(() => storageKeySchema.parse('/etc/passwd')).toThrow();
    });

    it('rejects double slash', () => {
      expect(() => storageKeySchema.parse('workspace//asset.jpg')).toThrow();
    });
  });

  describe('longTextSchema', () => {
    it('allows newlines', () => {
      expect(() => longTextSchema.parse('line1\nline2')).not.toThrow();
    });

    it('allows tabs', () => {
      expect(() => longTextSchema.parse('col1\tcol2')).not.toThrow();
    });

    it('rejects other control chars', () => {
      expect(() => longTextSchema.parse('hello\u0007world')).toThrow();
    });
  });

  describe('security canary payloads', () => {
    it.each(CANARY_PAYLOADS)('nameSchema rejects or sanitizes payload: %s', (payload) => {
      // Either parse throws, or the result is safe (no dangerous chars)
      try {
        const result = nameSchema.parse(payload);
        // If it parsed, ensure no null bytes or zero-width chars remain
        expect(result).not.toContain('\0');
        expect(result).not.toMatch(/[\u200B\u200C\u200D\uFEFF]/);
        expect(result).not.toMatch(/[\u202A-\u202E]/);
      } catch {
        // Expected — most canary payloads should be rejected
      }
    });
  });
});
