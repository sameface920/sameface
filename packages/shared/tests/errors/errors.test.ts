import { describe, it, expect } from 'vitest';
import {
  httpStatusFor,
  isClientError,
  isRetryable,
} from '../../src/errors/codes.js';
import {
  buildProblemDetails,
  ProblemDetailsSchema,
} from '../../src/errors/problem-details.js';
import { roleIsAbove, roleIsAtLeast } from '../../src/enums/roles.js';

describe('Error codes and HTTP mapping', () => {
  it('maps error codes to appropriate status codes', () => {
    expect(httpStatusFor('not_found')).toBe(404);
    expect(httpStatusFor('insufficient_credits')).toBe(402);
    expect(httpStatusFor('provider_unavailable')).toBe(503);
  });

  it('identifies client vs server errors', () => {
    expect(isClientError('validation_failed')).toBe(true);
    expect(isClientError('unauthenticated')).toBe(true);
    expect(isClientError('provider_unavailable')).toBe(false);
  });

  it('identifies retryable errors', () => {
    expect(isRetryable('rate_limited')).toBe(true);
    expect(isRetryable('provider_unavailable')).toBe(true);
    expect(isRetryable('unknown')).toBe(true);
    expect(isRetryable('validation_failed')).toBe(false);
  });
});

describe('Problem Details builder and schema', () => {
  it('builds valid ProblemDetails structure', () => {
    const pd = buildProblemDetails({
      code: 'validation_failed',
      title: 'Bad Request',
      status: 400,
      detail: 'Field missing',
      fieldErrors: { name: ['string.too_short'] },
      retryAfterSeconds: 5,
    });

    expect(pd.code).toBe('validation_failed');
    expect(pd.status).toBe(400);
    expect(pd.extensions?.fieldErrors).toEqual({ name: ['string.too_short'] });
    expect(pd.extensions?.retryAfterSeconds).toBe(5);

    expect(() => ProblemDetailsSchema.parse(pd)).not.toThrow();
  });

  it('builds ProblemDetails without extensions when none provided', () => {
    const pd = buildProblemDetails({
      code: 'unknown',
      title: 'Server Error',
      status: 500,
    });

    expect(pd.extensions).toBeUndefined();
    expect(pd.type).toBe('about:blank');
  });

  it('builds ProblemDetails with only fieldErrors', () => {
    const pd = buildProblemDetails({
      code: 'validation_failed',
      title: 'Validation Error',
      status: 422,
      fieldErrors: { email: ['string.email'] },
    });
    expect(pd.extensions?.fieldErrors).toEqual({ email: ['string.email'] });
    expect(pd.extensions?.retryAfterSeconds).toBeUndefined();
  });

  it('builds ProblemDetails with only retryAfterSeconds', () => {
    const pd = buildProblemDetails({
      code: 'rate_limited',
      title: 'Too Many Requests',
      status: 429,
      retryAfterSeconds: 60,
    });
    expect(pd.extensions?.retryAfterSeconds).toBe(60);
    expect(pd.extensions?.fieldErrors).toBeUndefined();
  });
});


describe('Role hierarchy comparison', () => {
  it('correctly compares role levels', () => {
    expect(roleIsAbove('owner', 'admin')).toBe(true);
    expect(roleIsAbove('admin', 'editor')).toBe(true);
    expect(roleIsAbove('editor', 'viewer')).toBe(true);
    expect(roleIsAbove('viewer', 'viewer')).toBe(false);

    expect(roleIsAtLeast('admin', 'admin')).toBe(true);
    expect(roleIsAtLeast('admin', 'editor')).toBe(true);
    expect(roleIsAtLeast('editor', 'admin')).toBe(false);
  });
});
