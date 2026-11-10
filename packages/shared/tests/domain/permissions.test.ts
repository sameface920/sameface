import { describe, it, expect } from 'vitest';
import { PERMISSIONS, ROLE_PERMISSIONS, can, POLICY_MATRIX } from '../../src/domain/permissions.js';
import type { Role } from '../../src/enums/roles.js';
import type { Permission } from '../../src/domain/permissions.js';

const ROLES: Role[] = ['viewer', 'editor', 'admin', 'owner'];

describe('Permissions', () => {
  describe('can()', () => {
    it('viewer can read content', () => expect(can('viewer', 'content.read')).toBe(true));
    it('viewer cannot manage workspace', () => expect(can('viewer', 'workspace.manage')).toBe(false));
    it('viewer cannot manage billing', () => expect(can('viewer', 'billing.manage')).toBe(false));
    it('editor can write content', () => expect(can('editor', 'content.write')).toBe(true));
    it('editor cannot manage members', () => expect(can('editor', 'members.manage')).toBe(false));
    it('editor cannot manage billing', () => expect(can('editor', 'billing.manage')).toBe(false));
    it('admin can manage workspace', () => expect(can('admin', 'workspace.manage')).toBe(true));
    it('admin can manage members', () => expect(can('admin', 'members.manage')).toBe(true));
    it('admin cannot manage billing', () => expect(can('admin', 'billing.manage')).toBe(false));
    it('admin can read audit', () => expect(can('admin', 'audit.read')).toBe(true));
    it('owner can manage billing', () => expect(can('owner', 'billing.manage')).toBe(true));
    it('owner can read audit', () => expect(can('owner', 'audit.read')).toBe(true));
    // Admin permissions are never granted by workspace role
    it('owner cannot use admin.kill_switch', () => expect(can('owner', 'admin.kill_switch')).toBe(false));
    it('admin cannot use admin.kill_switch', () => expect(can('admin', 'admin.kill_switch')).toBe(false));
  });

  describe('privilege escalation: higher roles have all permissions of lower roles', () => {
    it('editor has all viewer permissions', () => {
      for (const perm of PERMISSIONS) {
        if (can('viewer', perm)) {
          expect(can('editor', perm), `editor should have permission ${perm}`).toBe(true);
        }
      }
    });

    it('admin has all editor permissions', () => {
      for (const perm of PERMISSIONS) {
        if (can('editor', perm)) {
          expect(can('admin', perm), `admin should have permission ${perm}`).toBe(true);
        }
      }
    });
  });

  describe('POLICY_MATRIX', () => {
    it('covers all roles', () => {
      for (const role of ROLES) {
        expect(POLICY_MATRIX[role]).toBeDefined();
      }
    });

    it('covers all permissions', () => {
      for (const role of ROLES) {
        for (const perm of PERMISSIONS) {
          expect(typeof POLICY_MATRIX[role]?.[perm]).toBe('boolean');
        }
      }
    });

    it('matrix matches can() for all combinations', () => {
      for (const role of ROLES) {
        for (const perm of PERMISSIONS) {
          expect(POLICY_MATRIX[role]?.[perm]).toBe(can(role, perm));
        }
      }
    });
  });

  describe('ROLE_PERMISSIONS sets', () => {
    it('viewer set has correct size', () => {
      expect(ROLE_PERMISSIONS.viewer.size).toBe(2); // content.read, asset.download
    });

    it('no role has admin.* granted by default', () => {
      for (const role of ROLES) {
        const adminPerms = PERMISSIONS.filter((p) => p.startsWith('admin.'));
        for (const perm of adminPerms) {
          expect(can(role, perm as Permission)).toBe(false);
        }
      }
    });
  });
});
