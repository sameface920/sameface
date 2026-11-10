/**
 * Pagination primitives.
 *
 * cursor: opaque, max-length string token
 * pageSize: 1–PAGE_SIZE_MAX, default PAGE_SIZE_DEFAULT
 */
import { z } from 'zod';
import { CURSOR_MAX, PAGE_SIZE_DEFAULT, PAGE_SIZE_MAX, PAGE_SIZE_MIN } from '../limits.js';

export const cursorSchema = z
  .string()
  .min(1, 'string.too_short')
  .max(CURSOR_MAX, 'string.too_long')
  .describe(`Opaque pagination cursor. Max ${CURSOR_MAX} chars.`);

export type Cursor = z.infer<typeof cursorSchema>;

export const pageSizeSchema = z
  .number()
  .int('number.not_int')
  .min(PAGE_SIZE_MIN, 'number.too_small')
  .max(PAGE_SIZE_MAX, 'number.too_large')
  .default(PAGE_SIZE_DEFAULT)
  .describe(
    `Page size: ${PAGE_SIZE_MIN}–${PAGE_SIZE_MAX}. Default ${PAGE_SIZE_DEFAULT}.`
  );

export const paginationQuerySchema = z
  .object({
    cursor: cursorSchema.optional(),
    pageSize: pageSizeSchema,
  })
  .describe('Standard pagination query parameters.');

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export const paginatedResultSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z
    .object({
      items: z.array(itemSchema),
      nextCursor: cursorSchema.optional(),
      total: z.number().int().min(0).optional(),
    })
    .describe('Standard paginated result envelope.');
