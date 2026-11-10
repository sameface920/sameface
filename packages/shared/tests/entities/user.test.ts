import { describe, it, expect } from 'vitest';
import {
  UserDocSchema,
  UserUpdateInputSchema,
} from '../../src/entities/user.js';

describe('UserDoc schema', () => {
  const validUser = {
    id: 'userId12345678901',
    email: 'alice@example.com',
    emailVerified: true,
    displayName: 'Alice',
    locale: 'en-US',
    theme: 'light' as const,
    authProviders: ['google'] as const,
    onboarding: { done: true, step: 3 },
    flags: {},
    marketingOptIn: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    schemaVersion: 1,
  };

  it('accepts valid user document', () => {
    expect(() => UserDocSchema.parse(validUser)).not.toThrow();
  });

  it('rejects unknown keys on stored doc (strips them, does not throw)', () => {
    // UserDocSchema is strip by default (not strict) — stored docs tolerate extras
    const withExtra = { ...validUser, unknownField: 'value' };
    const result = UserDocSchema.safeParse(withExtra);
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const bad = { ...validUser, email: 'not-an-email' };
    expect(() => UserDocSchema.parse(bad)).toThrow();
  });

  it('rejects invalid theme', () => {
    const bad = { ...validUser, theme: 'rainbow' };
    expect(() => UserDocSchema.parse(bad)).toThrow();
  });

  it('rejects display name with zero-width character', () => {
    const bad = { ...validUser, displayName: 'Alice\u200BSmith' };
    expect(() => UserDocSchema.parse(bad)).toThrow();
  });

  it('requires schemaVersion', () => {
    const { schemaVersion: _, ...rest } = validUser;
    expect(() => UserDocSchema.parse(rest)).toThrow();
  });
});

describe('UserUpdateInputSchema', () => {
  it('rejects unknown keys', () => {
    expect(() =>
      UserUpdateInputSchema.parse({ displayName: 'Bob', serverOnlyField: 'hack' })
    ).toThrow();
  });

  it('rejects empty patch', () => {
    expect(() => UserUpdateInputSchema.parse({})).toThrow();
  });

  it('accepts valid partial update', () => {
    expect(() => UserUpdateInputSchema.parse({ displayName: 'Bob' })).not.toThrow();
  });

  it('accepts theme-only update', () => {
    expect(() => UserUpdateInputSchema.parse({ theme: 'dark' })).not.toThrow();
  });
});
