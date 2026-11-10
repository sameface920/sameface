import { describe, it, expect } from 'vitest';
import { isPiiField, redactPii } from '../../src/meta/pii.js';

describe('PII handling', () => {
  it('correctly identifies PII fields', () => {
    expect(isPiiField('user', 'email')).toBe(true);
    expect(isPiiField('user', 'displayName')).toBe(true);
    expect(isPiiField('workspace', 'billing.stripeCustomerId')).toBe(true);
    expect(isPiiField('user', 'locale')).toBe(false);
  });

  it('redacts top-level PII fields without mutating input', () => {
    const user = {
      email: 'user@example.com',
      displayName: 'Alice',
      locale: 'en',
    };
    const redacted = redactPii('user', user);
    expect(redacted.email).toBe('[REDACTED]');
    expect(redacted.displayName).toBe('[REDACTED]');
    expect(redacted.locale).toBe('en');
    expect(user.email).toBe('user@example.com'); // unmutated
  });

  it('redacts nested PII fields (dot paths)', () => {
    const ws = {
      name: 'Acme Corp',
      billing: {
        stripeCustomerId: 'cus_123456789',
        status: 'active',
      },
    };
    const redacted = redactPii('workspace', ws);
    expect(redacted.billing.stripeCustomerId).toBe('[REDACTED]');
    expect(redacted.billing.status).toBe('active');
    expect(redacted.name).toBe('Acme Corp');
  });

  it('handles null or missing parent objects gracefully', () => {
    const ws = {
      name: 'Acme Corp',
      billing: null,
    };
    const redacted = redactPii('workspace', ws as any);
    expect(redacted.name).toBe('Acme Corp');
    expect(redacted.billing).toBeNull();
  });
});

