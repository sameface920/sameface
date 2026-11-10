import { describe, it, expect } from 'vitest';
import {
  CLIENT_WRITABLE_FIELDS,
  isClientWritableField,
  type ClientWritableEntityName,
} from '../../src/meta/client-writable-fields.js';
import {
  SERVER_ONLY_FIELDS,
  isServerOnlyField,
  type EntityName,
} from '../../src/meta/server-only-fields.js';

describe('Field Registries', () => {
  describe('client-writable fields', () => {
    it('verifies client writable fields for known entities', () => {
      const entities = Object.keys(CLIENT_WRITABLE_FIELDS) as ClientWritableEntityName[];
      expect(entities.length).toBeGreaterThan(0);

      for (const entity of entities) {
        const fields = CLIENT_WRITABLE_FIELDS[entity];
        for (const field of fields) {
          expect(isClientWritableField(entity, field)).toBe(true);
        }
        // Non-existent field should return false
        expect(isClientWritableField(entity, '__non_existent_field__')).toBe(false);
      }
    });

    it('identifies known client fields correctly', () => {
      expect(isClientWritableField('user', 'displayName')).toBe(true);
      expect(isClientWritableField('user', 'id')).toBe(false);
      expect(isClientWritableField('workspace', 'name')).toBe(true);
      expect(isClientWritableField('workspace', 'plan')).toBe(false);
      expect(isClientWritableField('member', 'role')).toBe(true);
      expect(isClientWritableField('member', 'userId')).toBe(false);
      expect(isClientWritableField('character', 'name')).toBe(true);
      expect(isClientWritableField('scene', 'orderKey')).toBe(true);
    });
  });

  describe('server-only fields', () => {
    it('verifies server only fields for all entity types', () => {
      const entities = Object.keys(SERVER_ONLY_FIELDS) as EntityName[];
      expect(entities.length).toBeGreaterThan(0);

      for (const entity of entities) {
        const fields = SERVER_ONLY_FIELDS[entity];
        for (const field of fields) {
          expect(isServerOnlyField(entity, field)).toBe(true);
        }
        // Non-existent field should return false
        expect(isServerOnlyField(entity, '__client_only_field__')).toBe(false);
      }
    });

    it('identifies critical server-only fields', () => {
      expect(isServerOnlyField('user', 'emailVerified')).toBe(true);
      expect(isServerOnlyField('workspace', 'credits')).toBe(true);
      expect(isServerOnlyField('character', 'activeProfileVersion')).toBe(true);
      expect(isServerOnlyField('job', 'lease')).toBe(true);
      expect(isServerOnlyField('ledger', 'balanceAfter')).toBe(true);
      expect(isServerOnlyField('audit', 'hash')).toBe(true);
    });



  });
});
