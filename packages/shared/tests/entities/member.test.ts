import { describe, it, expect } from 'vitest';
import {
  MemberDocSchema,
  MemberCreateInputSchema,
  MemberUpdateInputSchema,
  assertSingleOwner,
  canChangeRole,
} from '../../src/entities/member.js';

describe('Member entity', () => {
  const validMember = {
    uid: 'usr_1234567890abcdef',
    workspaceId: 'ws_1234567890abcdef',
    role: 'editor' as const,
    email: 'member@example.com',
    status: 'active' as const,
    invitedBy: 'usr_owner1234567890',
    joinedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    schemaVersion: 1,
  };

  it('accepts valid member document', () => {
    expect(() => MemberDocSchema.parse(validMember)).not.toThrow();
  });

  it('accepts member invite input', () => {
    const invite = MemberCreateInputSchema.parse({
      email: 'newbie@example.com',
      role: 'editor',
    });
    expect(invite.role).toBe('editor');
  });

  it('accepts member role update input', () => {
    const update = MemberUpdateInputSchema.parse({ role: 'admin' });
    expect(update.role).toBe('admin');
  });

  describe('assertSingleOwner', () => {
    it('returns ok for exactly one owner', () => {
      const res = assertSingleOwner([
        { uid: 'u1', role: 'owner' },
        { uid: 'u2', role: 'admin' },
      ]);
      expect(res).toBe('ok');
    });

    it('returns no_owner when zero owners', () => {
      const res = assertSingleOwner([
        { uid: 'u1', role: 'admin' },
        { uid: 'u2', role: 'viewer' },
      ]);
      expect(res).toBe('no_owner');
    });

    it('returns multiple_owners when more than one owner', () => {
      const res = assertSingleOwner([
        { uid: 'u1', role: 'owner' },
        { uid: 'u2', role: 'owner' },
      ]);
      expect(res).toBe('multiple_owners');
    });
  });

  describe('canChangeRole', () => {
    it('forbids modifying owner', () => {
      expect(canChangeRole('owner', 'owner', 'admin')).toBe('actor_cannot_touch_owner');
      expect(canChangeRole('admin', 'owner', 'viewer')).toBe('actor_cannot_touch_owner');
    });

    it('forbids escalating above own role', () => {
      expect(canChangeRole('editor', 'viewer', 'admin')).toBe('actor_cannot_escalate_above_self');
      expect(canChangeRole('admin', 'viewer', 'owner')).toBe('actor_cannot_escalate_above_self');
    });

    it('forbids admin demoting equal admin', () => {
      expect(canChangeRole('admin', 'admin', 'editor')).toBe('actor_cannot_demote_equal');
    });

    it('allows owner to change admin to editor', () => {
      expect(canChangeRole('owner', 'admin', 'editor')).toBe('ok');
    });

    it('allows admin to change viewer to editor', () => {
      expect(canChangeRole('admin', 'viewer', 'editor')).toBe('ok');
    });
  });
});
