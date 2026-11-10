/**
 * Roles and permissions.
 *
 * PERMISSIONS const list, ROLE_PERMISSIONS map, can(role, permission).
 * This matrix is also consumed by Firestore rules tests and API authorization tests.
 */
import type { Role } from '../enums/roles.js';

// ---------------------------------------------------------------------------
// Permission registry
// ---------------------------------------------------------------------------

export const PERMISSIONS = [
  'workspace.manage',
  'members.manage',
  'billing.manage',
  'content.read',
  'content.write',
  'content.delete',
  'job.create',
  'job.cancel',
  'asset.download',
  'audit.read',
  'admin.kill_switch',
  'admin.impersonate',
  'admin.adjust_credits',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

// ---------------------------------------------------------------------------
// Role → permissions mapping
// ---------------------------------------------------------------------------

export const ROLE_PERMISSIONS: Readonly<Record<Role, ReadonlySet<Permission>>> = {
  viewer: new Set<Permission>([
    'content.read',
    'asset.download',
  ]),
  editor: new Set<Permission>([
    'content.read',
    'content.write',
    'content.delete',
    'job.create',
    'job.cancel',
    'asset.download',
  ]),
  admin: new Set<Permission>([
    'workspace.manage',
    'members.manage',
    'content.read',
    'content.write',
    'content.delete',
    'job.create',
    'job.cancel',
    'asset.download',
    'audit.read',
  ]),
  owner: new Set<Permission>([
    'workspace.manage',
    'members.manage',
    'billing.manage',
    'content.read',
    'content.write',
    'content.delete',
    'job.create',
    'job.cancel',
    'asset.download',
    'audit.read',
    // admin.* intentionally omitted — requires platform admin elevation
  ]),
} as const;

// ---------------------------------------------------------------------------
// can() — the central permission check
// ---------------------------------------------------------------------------

/**
 * Returns true if `role` grants `permission`.
 * Platform admin permissions (admin.*) are never granted by workspace role alone.
 */
export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].has(permission);
}

// ---------------------------------------------------------------------------
// Policy test matrix — exported as data for tests and Firestore rules
// ---------------------------------------------------------------------------

/**
 * Complete matrix: every role against every permission.
 * shape: { [role]: { [permission]: boolean } }
 */
export const POLICY_MATRIX: Readonly<
  Record<Role, Readonly<Record<Permission, boolean>>>
> = (() => {
  const roles = ['viewer', 'editor', 'admin', 'owner'] as const satisfies readonly Role[];
  const result = {} as Record<Role, Record<Permission, boolean>>;
  for (const role of roles) {
    result[role] = {} as Record<Permission, boolean>;
    for (const perm of PERMISSIONS) {
      result[role][perm] = can(role, perm);
    }
  }
  return result as Readonly<Record<Role, Readonly<Record<Permission, boolean>>>>;
})();
