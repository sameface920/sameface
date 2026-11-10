import { z } from 'zod';

/** All workspace member roles, ordered from least to most privileged. */
export const ROLES = ['viewer', 'editor', 'admin', 'owner'] as const;

export const RoleSchema = z.enum(ROLES).describe(
  'Workspace member role. viewer < editor < admin < owner.'
);

export type Role = z.infer<typeof RoleSchema>;

/** Numeric weight for role comparison (higher = more privileged). */
export const ROLE_WEIGHT: Record<Role, number> = {
  viewer: 0,
  editor: 1,
  admin: 2,
  owner: 3,
} as const;

/** Returns true if `a` is strictly more privileged than `b`. */
export function roleIsAbove(a: Role, b: Role): boolean {
  return ROLE_WEIGHT[a] > ROLE_WEIGHT[b];
}

/** Returns true if `a` is at least as privileged as `b`. */
export function roleIsAtLeast(a: Role, b: Role): boolean {
  return ROLE_WEIGHT[a] >= ROLE_WEIGHT[b];
}
