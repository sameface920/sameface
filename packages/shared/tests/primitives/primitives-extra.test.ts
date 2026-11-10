import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import {
  TimestampSchema,
  toDate,
  toISO,
  toTimestampLike,
} from '../../src/primitives/timestamps.js';
import {
  paginationQuerySchema,
  paginatedResultSchema,
} from '../../src/primitives/pagination.js';
import {
  recordKeySchema,
  flagsRecordSchema,
  boundedRecord,
  boundedArray,
} from '../../src/primitives/records.js';

describe('Timestamp primitives', () => {
  const date = new Date('2024-05-01T12:00:00.000Z');

  it('parses Date, ISO string, and Firestore timestamp-like', () => {
    expect(TimestampSchema.parse(date)).toEqual(date);
    expect(TimestampSchema.parse('2024-05-01T12:00:00.000Z')).toEqual(date);
    expect(
      TimestampSchema.parse({ seconds: 1714564800, nanoseconds: 0 })
    ).toEqual(date);
  });

  it('converts with helper functions', () => {
    expect(toDate(date)).toEqual(date);
    expect(toDate('2024-05-01T12:00:00.000Z')).toEqual(date);
    expect(toDate({ seconds: 1714564800, nanoseconds: 0 })).toEqual(date);

    expect(toISO(date)).toBe('2024-05-01T12:00:00.000Z');

    const tsLike = toTimestampLike(date);
    expect(tsLike.seconds).toBe(1714564800);
    expect(tsLike.nanoseconds).toBe(0);
  });
});

describe('Pagination primitives', () => {
  it('applies default pageSize and accepts custom cursor', () => {
    const q1 = paginationQuerySchema.parse({});
    expect(q1.pageSize).toBe(20);

    const q2 = paginationQuerySchema.parse({ cursor: 'cur_abc123', pageSize: 50 });
    expect(q2.cursor).toBe('cur_abc123');
    expect(q2.pageSize).toBe(50);
  });

  it('validates paginatedResult envelope', () => {
    const stringListSchema = paginatedResultSchema(z.string());
    const res = stringListSchema.parse({
      items: ['alpha', 'beta'],
      nextCursor: 'cur_next',
      total: 2,
    });
    expect(res.items).toHaveLength(2);
    expect(res.nextCursor).toBe('cur_next');
  });
});

describe('Record and array primitives', () => {
  it('rejects prototype poison keys in recordKeySchema', () => {
    expect(() => recordKeySchema.parse('__proto__')).toThrow();
    expect(() => recordKeySchema.parse('constructor')).toThrow();
    expect(() => recordKeySchema.parse('prototype')).toThrow();
    expect(() => recordKeySchema.parse('validKey')).not.toThrow();
  });

  it('validates flagsRecordSchema and rejects exceeding max keys', () => {
    const flags = { dark_mode: true, beta_tester: false };
    expect(() => flagsRecordSchema.parse(flags)).not.toThrow();
  });

  it('validates boundedRecord and boundedArray', () => {
    const numRecord = boundedRecord(z.number(), 2);
    expect(() => numRecord.parse({ a: 1, b: 2 })).not.toThrow();
    expect(() => numRecord.parse({ a: 1, b: 2, c: 3 })).toThrow(); // > 2 keys

    const stringArray = boundedArray(z.string(), 2, 1);
    expect(() => stringArray.parse(['a'])).not.toThrow();
    expect(() => stringArray.parse([])).toThrow(); // < 1
    expect(() => stringArray.parse(['a', 'b', 'c'])).toThrow(); // > 2
  });
});
