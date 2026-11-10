import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { formatZodError, stableErrorMap } from '../../src/errors/zod-formatter.js';

describe('Zod error formatter', () => {
  describe('formatZodError - real Zod errors', () => {
    it('formats too_small (string) as string.too_short', () => {
      const schema = z.string().min(5);
      const result = schema.safeParse('ab');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('string.too_short');
      }
    });

    it('formats too_big (string) as string.too_long', () => {
      const schema = z.string().max(3);
      const result = schema.safeParse('toolong');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('string.too_long');
      }
    });

    it('formats invalid_type as type.invalid', () => {
      const schema = z.number();
      const result = schema.safeParse('not-a-number');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('type.invalid');
      }
    });

    it('formats literal mismatch', () => {
      const schema = z.literal('hello');
      const result = schema.safeParse('world');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        const errs = fieldErrors['_root'] ?? [];
        expect(errs.includes('enum.invalid') || errs.includes('type.invalid_literal')).toBe(true);
      }
    });


    it('formats invalid_enum_value as enum.invalid', () => {
      const schema = z.enum(['a', 'b', 'c']);
      const result = schema.safeParse('d');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('enum.invalid');
      }
    });

    it('formats unrecognized_keys as object.unknown_keys', () => {
      const schema = z.object({ name: z.string() }).strict();
      const result = schema.safeParse({ name: 'Alice', unknown: 'field' });
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('object.unknown_keys');
      }
    });

    it('formats email validation error as string.email', () => {
      const schema = z.string().email();
      const result = schema.safeParse('not-an-email');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('string.email');
      }
    });

    it('formats url validation error as string.url', () => {
      const schema = z.string().url();
      const result = schema.safeParse('not-a-url');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        const errors = fieldErrors['_root'] ?? [];
        const hasUrl = errors.some(e => e === 'string.url' || e.startsWith('string.format.'));
        expect(hasUrl).toBe(true);
      }
    });

    it('formats nested field errors with dot-path', () => {
      const schema = z.object({
        user: z.object({
          email: z.string().email(),
        }),
      });
      const result = schema.safeParse({ user: { email: 'bad' } });
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        const emailErrors = fieldErrors['user.email'] ?? [];
        const hasEmail = emailErrors.some(e => e === 'string.email' || e.startsWith('string.format.'));
        expect(hasEmail).toBe(true);
      }
    });

    it('deduplicates duplicate keys for same path', () => {
      const schema = z.string().min(5).email();
      const result = schema.safeParse('ab');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        const rootErrors = fieldErrors['_root'] ?? [];
        expect(rootErrors.length).toBe(new Set(rootErrors).size);
      }
    });

    it('appends multiple distinct keys for the same field path', () => {
      const syntheticError = {
        issues: [
          { code: 'invalid_type', path: ['field'] },
          { code: 'too_small', origin: 'string', path: ['field'] },
        ],
      } as unknown as z.ZodError;
      const { fieldErrors } = formatZodError(syntheticError);
      expect(fieldErrors['field']).toEqual(['type.invalid', 'string.too_short']);
    });


    it('handles Infinity gracefully (produces type.invalid in Zod4, number.not_finite in Zod3)', () => {
      const schema = z.number().finite();
      const result = schema.safeParse(Infinity);
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        const errors = fieldErrors['_root'] ?? [];
        const hasFiniteError = errors.some(e =>
          e === 'number.not_finite' || e === 'type.invalid' || e === 'unknown'
        );
        expect(hasFiniteError).toBe(true);
      }
    });

    it('returns _root key for top-level errors', () => {
      const schema = z.string();
      const result = schema.safeParse(42);
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect('_root' in fieldErrors).toBe(true);
      }
    });

    it('formats custom refinement with stable key in params', () => {
      const schema = z.string().refine(
        (s) => s.startsWith('sf_'),
        { params: { key: 'custom.invalid_prefix' } }
      );
      const result = schema.safeParse('bad');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('custom.invalid_prefix');
      }
    });

    it('formats custom refinement with message as stable key (no spaces)', () => {
      const schema = z.string().refine(
        (s) => s.startsWith('sf_'),
        { message: 'custom_stable_key' }
      );
      const result = schema.safeParse('bad');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('custom_stable_key');
      }
    });

    it('formats custom refinement with human message as custom.invalid', () => {
      const schema = z.string().refine(
        (s) => s.startsWith('sf_'),
        { message: 'This is a long sentence message' }
      );
      const result = schema.safeParse('bad');
      expect(result.success).toBe(false);
      if (!result.success) {
        const { fieldErrors } = formatZodError(result.error);
        expect(fieldErrors['_root']).toContain('custom.invalid');
      }
    });
  });

  describe('synthetic issue coverage for formatZodError and stableErrorMap', () => {
    const testCases: Array<{ issue: Record<string, unknown>; expectedKey: string }> = [
      // invalid_literal
      { issue: { code: 'invalid_literal', path: [] }, expectedKey: 'type.invalid_literal' },

      // too_small variations
      { issue: { code: 'too_small', origin: 'number', path: [] }, expectedKey: 'number.too_small' },

      { issue: { code: 'too_small', origin: 'bigint', path: [] }, expectedKey: 'number.too_small' },
      { issue: { code: 'too_small', origin: 'int', path: [] }, expectedKey: 'number.too_small' },
      { issue: { code: 'too_small', origin: 'array', path: [] }, expectedKey: 'array.too_short' },
      { issue: { code: 'too_small', origin: 'set', path: [] }, expectedKey: 'set.too_small' },
      { issue: { code: 'too_small', origin: 'date', path: [] }, expectedKey: 'date.too_early' },
      { issue: { code: 'too_small', origin: 'other_type', path: [] }, expectedKey: 'value.too_small' },
      { issue: { code: 'too_small', type: 'string', path: [] }, expectedKey: 'string.too_short' },

      // too_big variations
      { issue: { code: 'too_big', origin: 'number', path: [] }, expectedKey: 'number.too_large' },
      { issue: { code: 'too_big', origin: 'bigint', path: [] }, expectedKey: 'number.too_large' },
      { issue: { code: 'too_big', origin: 'int', path: [] }, expectedKey: 'number.too_large' },
      { issue: { code: 'too_big', origin: 'array', path: [] }, expectedKey: 'array.too_long' },
      { issue: { code: 'too_big', origin: 'set', path: [] }, expectedKey: 'set.too_large' },
      { issue: { code: 'too_big', origin: 'date', path: [] }, expectedKey: 'date.too_late' },
      { issue: { code: 'too_big', origin: 'other_type', path: [] }, expectedKey: 'value.too_large' },
      { issue: { code: 'too_big', type: 'string', path: [] }, expectedKey: 'string.too_long' },


      // invalid_format variations
      { issue: { code: 'invalid_format', format: 'email', path: [] }, expectedKey: 'string.email' },
      { issue: { code: 'invalid_format', format: 'url', path: [] }, expectedKey: 'string.url' },
      { issue: { code: 'invalid_format', format: 'uuid', path: [] }, expectedKey: 'string.uuid' },
      { issue: { code: 'invalid_format', format: 'cuid', path: [] }, expectedKey: 'string.uuid' },
      { issue: { code: 'invalid_format', format: 'cuid2', path: [] }, expectedKey: 'string.uuid' },
      { issue: { code: 'invalid_format', format: 'ulid', path: [] }, expectedKey: 'string.uuid' },
      { issue: { code: 'invalid_format', format: 'regex', path: [] }, expectedKey: 'string.pattern' },
      { issue: { code: 'invalid_format', format: 'datetime', path: [] }, expectedKey: 'string.datetime' },
      { issue: { code: 'invalid_format', format: 'ip', path: [] }, expectedKey: 'string.ip' },
      { issue: { code: 'invalid_format', format: 'ipv4', path: [] }, expectedKey: 'string.ip' },
      { issue: { code: 'invalid_format', format: 'ipv6', path: [] }, expectedKey: 'string.ip' },
      { issue: { code: 'invalid_format', format: 'emoji', path: [] }, expectedKey: 'string.emoji' },
      { issue: { code: 'invalid_format', format: 'base64', path: [] }, expectedKey: 'string.base64' },
      { issue: { code: 'invalid_format', format: 'jwt', path: [] }, expectedKey: 'string.jwt' },
      { issue: { code: 'invalid_format', format: 'unknown_format', path: [] }, expectedKey: 'string.format.unknown_format' },

      // invalid_string (Zod 3 legacy)
      { issue: { code: 'invalid_string', validation: 'email', path: [] }, expectedKey: 'string.email' },
      { issue: { code: 'invalid_string', validation: 'url', path: [] }, expectedKey: 'string.url' },
      { issue: { code: 'invalid_string', validation: 'uuid', path: [] }, expectedKey: 'string.uuid' },
      { issue: { code: 'invalid_string', validation: 'regex', path: [] }, expectedKey: 'string.pattern' },
      { issue: { code: 'invalid_string', validation: 'datetime', path: [] }, expectedKey: 'string.datetime' },
      { issue: { code: 'invalid_string', validation: 'ip', path: [] }, expectedKey: 'string.ip' },
      { issue: { code: 'invalid_string', validation: 'other', path: [] }, expectedKey: 'string.invalid' },

      // Enums
      { issue: { code: 'invalid_enum_value', path: [] }, expectedKey: 'enum.invalid' },
      { issue: { code: 'invalid_value', path: [] }, expectedKey: 'enum.invalid' },

      // Unions & functions & dates
      { issue: { code: 'invalid_union', path: [] }, expectedKey: 'union.invalid' },
      { issue: { code: 'invalid_union_discriminator', path: [] }, expectedKey: 'union.discriminator_invalid' },
      { issue: { code: 'invalid_arguments', path: [] }, expectedKey: 'function.invalid_arguments' },
      { issue: { code: 'invalid_return_type', path: [] }, expectedKey: 'function.invalid_return_type' },
      { issue: { code: 'invalid_date', path: [] }, expectedKey: 'date.invalid' },
      { issue: { code: 'not_multiple_of', path: [] }, expectedKey: 'number.not_multiple_of' },
      { issue: { code: 'not_finite', path: [] }, expectedKey: 'number.not_finite' },

      // Custom
      { issue: { code: 'custom', params: { key: 'custom.from_params' }, path: [] }, expectedKey: 'custom.from_params' },
      { issue: { code: 'custom', message: 'stable_message', path: [] }, expectedKey: 'stable_message' },
      { issue: { code: 'custom', message: 'message with space', path: [] }, expectedKey: 'custom.invalid' },
      { issue: { code: 'custom', path: [] }, expectedKey: 'custom.invalid' },

      // Default fallback
      { issue: { code: 'unrecognized_error_code_xyz', path: [] }, expectedKey: 'unknown' },
    ];

    for (const testCase of testCases) {
      const issue = testCase.issue;
      const expectedKey = testCase.expectedKey;
      const codeStr = String(issue['code']);
      const detailStr = String(issue['format'] ?? issue['origin'] ?? issue['validation'] ?? '');
      it(`maps issue ${codeStr} (${detailStr}) to ${expectedKey}`, () => {
        const syntheticError = { issues: [issue] } as unknown as z.ZodError;
        const { fieldErrors } = formatZodError(syntheticError);
        expect(fieldErrors['_root']).toContain(expectedKey);

        // Also test stableErrorMap directly
        const mapped = stableErrorMap(issue as any) as { message?: string } | undefined;
        expect(mapped?.message).toBe(expectedKey);
      });
    }
  });
});

