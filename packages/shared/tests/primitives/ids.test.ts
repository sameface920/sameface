import { describe, it, expect } from 'vitest';
import {
  UserIdSchema,
  WorkspaceIdSchema,
  CharacterIdSchema,
  assertUserId,
  assertWorkspaceId,
  assertCharacterId,
  assertProjectId,
  assertJobId,
  assertAssetId,
  isValidIdFormat,
  ID_FORMAT_REGEX,
} from '../../src/primitives/ids.js';



describe('ID primitives', () => {
  const validIds = [
    'abcdefgh',                        // min 8 chars
    'ABCDEFGH12345678',                // mixed case + digits
    'a-b_c-d_e-f_g-h',               // hyphens and underscores
    'aBcDeFgHiJkLmNoPqRsTuVwXyZ1234', // 30 chars
    'a'.repeat(64),                    // max 64 chars
  ];

  const invalidIds = [
    '',                   // empty
    'abc',                // too short (< 8)
    'a'.repeat(65),       // too long (> 64)
    'hello world',        // space
    'abc!def@ghi',        // special chars
    'abc\0defghi',        // null byte
    '中文字符',            // non-ASCII
  ];

  describe('UserIdSchema', () => {
    it.each(validIds)('accepts valid id: %s', (id) => {
      expect(() => UserIdSchema.parse(id)).not.toThrow();
    });

    it.each(invalidIds)('rejects invalid id: %s', (id) => {
      expect(() => UserIdSchema.parse(id)).toThrow();
    });

    it('accepts Firestore-style 20-char alphanumeric ID', () => {
      const firestoreId = 'ABC123abc456DEF789gh';
      expect(() => UserIdSchema.parse(firestoreId)).not.toThrow();
    });
  });

  describe('Brand type safety (runtime check only)', () => {
    it('assertUserId returns branded string', () => {
      const id = assertUserId('validId123456789');
      expect(typeof id).toBe('string');
      expect(id).toBe('validId123456789');
    });

    it('assertWorkspaceId throws on bad input', () => {
      expect(() => assertWorkspaceId('bad')).toThrow();
    });

    it('assertUserId throws on bad input', () => {
      expect(() => assertUserId('')).toThrow();
    });
  });

  describe('Cross-brand distinctness', () => {
    it('parseable with different schemas but same runtime value', () => {
      const rawId = 'validId123456789';
      const uid = UserIdSchema.parse(rawId);
      const wid = WorkspaceIdSchema.parse(rawId);
      // At runtime both are just strings — brand is a compile-time concept
      expect(uid).toBe(rawId);
      expect(wid).toBe(rawId);
    });
  });

  describe('isValidIdFormat', () => {
    it.each(validIds)('returns true for: %s', (id) => {
      expect(isValidIdFormat(id)).toBe(true);
    });

    it.each(invalidIds)('returns false for: %s', (id) => {
      expect(isValidIdFormat(id)).toBe(false);
    });
  });

  describe('boundary conditions', () => {
    it('accepts exactly 8 characters', () => {
      expect(() => UserIdSchema.parse('12345678')).not.toThrow();
    });

    it('accepts exactly 64 characters', () => {
      expect(() => UserIdSchema.parse('a'.repeat(64))).not.toThrow();
    });

    it('rejects 7 characters', () => {
      expect(() => UserIdSchema.parse('1234567')).toThrow();
    });

    it('rejects 65 characters', () => {
      expect(() => UserIdSchema.parse('a'.repeat(65))).toThrow();
    });
  });

  describe('CharacterIdSchema', () => {
    it('parses valid character ID', () => {
      const id = CharacterIdSchema.parse('char-id-12345678');
      expect(id).toBe('char-id-12345678');
    });
  });

  describe('Assertion helpers', () => {
    it('assertUserId narrows valid and throws on invalid', () => {
      expect(assertUserId('usr_12345678')).toBe('usr_12345678');
      expect(() => assertUserId('short')).toThrow();
    });

    it('assertWorkspaceId narrows valid and throws on invalid', () => {
      expect(assertWorkspaceId('ws_12345678')).toBe('ws_12345678');
      expect(() => assertWorkspaceId('short')).toThrow();
    });

    it('assertCharacterId narrows valid and throws on invalid', () => {
      expect(assertCharacterId('char_12345678')).toBe('char_12345678');
      expect(() => assertCharacterId('short')).toThrow();
    });

    it('assertProjectId narrows valid and throws on invalid', () => {
      expect(assertProjectId('proj_12345678')).toBe('proj_12345678');
      expect(() => assertProjectId('short')).toThrow();
    });

    it('assertJobId narrows valid and throws on invalid', () => {
      expect(assertJobId('job_12345678')).toBe('job_12345678');
      expect(() => assertJobId('short')).toThrow();
    });

    it('assertAssetId narrows valid and throws on invalid', () => {
      expect(assertAssetId('asset_12345678')).toBe('asset_12345678');
      expect(() => assertAssetId('short')).toThrow();
    });

    it('exposes ID_FORMAT_REGEX', () => {
      expect(ID_FORMAT_REGEX).toBeInstanceOf(RegExp);
      expect(ID_FORMAT_REGEX.test('valid-id_12345')).toBe(true);
      expect(ID_FORMAT_REGEX.test('short')).toBe(false);
    });
  });
});

