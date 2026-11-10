/**
 * Member entity — Firestore path: workspaces/{wsId}/members/{uid}
 *
 * Pure helper functions for role logic:
 *   assertSingleOwner(members)
 *   canChangeRole(actorRole, targetRole, newRole)
 */
import { z } from 'zod';
import { WorkspaceIdSchema, UserIdSchema } from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { emailSchema } from '../primitives/strings.js';
import { RoleSchema, roleIsAbove } from '../enums/roles.js';
import { MemberStatusSchema } from '../enums/statuses.js';
import type { Role } from '../enums/roles.js';
import { SCHEMA_VERSION_CURRENT } from '../limits.js';

// ---------------------------------------------------------------------------
// Stored document
// ---------------------------------------------------------------------------

export const MemberDocSchema = z
  .object({
    uid: UserIdSchema.describe('Member user UID.'),
    workspaceId: WorkspaceIdSchema.describe('Parent workspace ID.'),
    role: RoleSchema.describe('Member role.'),
    status: MemberStatusSchema.describe('Membership status.'),
    invitedBy: UserIdSchema.optional().describe('UID of the user who sent the invite.'),
    invitedEmail: emailSchema
      .optional()
      .describe('Email used in the invite (pending only). PII.'),
    joinedAt: TimestampSchema.optional().describe('When the user accepted the invite.'),
    createdAt: TimestampSchema.describe('Record creation time. Server-set.'),
    updatedAt: TimestampSchema.describe('Last update time. Server-set.'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe('Workspace member document (Firestore: workspaces/{wsId}/members/{uid}).');

export type MemberDoc = z.infer<typeof MemberDocSchema>;

// ---------------------------------------------------------------------------
// Create input (invite a new member)
// ---------------------------------------------------------------------------

export const MemberCreateInputSchema = z
  .object({
    email: emailSchema.describe('Email to invite.'),
    role: z
      .enum(['viewer', 'editor', 'admin'])
      .describe('Role to assign. Cannot invite as owner directly.'),
  })
  .strict()
  .describe('Input for inviting a new workspace member.');

export type MemberCreateInput = z.infer<typeof MemberCreateInputSchema>;

// ---------------------------------------------------------------------------
// Update input (change role)
// ---------------------------------------------------------------------------

export const MemberUpdateInputSchema = z
  .object({
    role: z
      .enum(['viewer', 'editor', 'admin'])
      .describe('New role. Cannot set owner via API — use transfer endpoint.'),
  })
  .strict()
  .describe('Change a member role (non-owner to non-owner only).');

export type MemberUpdateInput = z.infer<typeof MemberUpdateInputSchema>;

// ---------------------------------------------------------------------------
// Server-only fields
// ---------------------------------------------------------------------------

export const MEMBER_SERVER_ONLY_FIELDS = [
  'uid',
  'workspaceId',
  'joinedAt',
  'createdAt',
  'updatedAt',
  'schemaVersion',
] as const;

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

export const MEMBER_PII_FIELDS = ['invitedEmail'] as const;

// ---------------------------------------------------------------------------
// Pure helper functions
// ---------------------------------------------------------------------------

export type MemberRoleError =
  | 'no_owner'
  | 'multiple_owners'
  | 'self_demotion_of_owner'
  | 'actor_cannot_touch_owner'
  | 'actor_cannot_escalate_above_self'
  | 'actor_cannot_demote_equal'
  | 'ok';

/**
 * Validates that there is exactly one member with role 'owner'.
 * Returns 'ok' or an error code.
 */
export function assertSingleOwner(
  members: ReadonlyArray<{ uid: string; role: Role }>
): MemberRoleError {
  const owners = members.filter((m) => m.role === 'owner');
  if (owners.length === 0) return 'no_owner';
  if (owners.length > 1) return 'multiple_owners';
  return 'ok';
}

/**
 * Returns whether `actorRole` is allowed to change `targetRole` → `newRole`.
 *
 * Rules:
 *   - Owners cannot be demoted without a dedicated transfer.
 *   - Admins cannot touch owners.
 *   - You cannot escalate a member to above your own role.
 *   - You cannot demote someone who has the same role as you (unless you are owner).
 */
export function canChangeRole(
  actorRole: Role,
  targetCurrentRole: Role,
  newRole: Role
): MemberRoleError {
  // Nobody can remove or demote an owner via this path
  if (targetCurrentRole === 'owner') {
    return 'actor_cannot_touch_owner';
  }

  // Cannot escalate beyond own role
  if (roleIsAbove(newRole, actorRole)) {
    return 'actor_cannot_escalate_above_self';
  }

  // Admin cannot change roles of equals (other admins)
  if (actorRole !== 'owner' && targetCurrentRole === actorRole) {
    return 'actor_cannot_demote_equal';
  }

  return 'ok';
}
