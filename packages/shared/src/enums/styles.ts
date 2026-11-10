import { z } from 'zod';

/**
 * Bounded list of supported animation/illustration style IDs.
 * Adding a new style requires: (1) adding it here, (2) bumping schemaVersion
 * in affected entities, (3) updating the UI style picker.
 *
 * CONFIRM WITH FOUNDER: final style list before launch.
 */
export const STYLE_IDS = [
  'chibi',
  'comic',
  'pixel',
  'watercolor',
  'flat_vector',
  'toy_3d',
] as const;

export const StyleIdSchema = z.enum(STYLE_IDS).describe(
  'Visual style applied to character renders and episodes.'
);

export type StyleId = z.infer<typeof StyleIdSchema>;
