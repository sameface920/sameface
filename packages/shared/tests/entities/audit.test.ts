import { describe, it, expect } from 'vitest';
import {
  verifyAuditChain,
  auditHashInput,
  truncateIPv4,
  truncateIPv6,
  truncateIp,
} from '../../src/entities/audit.js';
import type { AuditLogDoc } from '../../src/entities/audit.js';
import { createHash } from 'node:crypto';

// ---------------------------------------------------------------------------
// Test hash function (Node crypto for tests only — not imported in src/)
// ---------------------------------------------------------------------------

function sha256(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function buildChain(count: number): AuditLogDoc[] {
  const entries: AuditLogDoc[] = [];
  for (let i = 0; i < count; i++) {
    const prevHash = i === 0 ? null : (entries[i - 1]?.hash ?? null);
    const base: Omit<AuditLogDoc, 'hash'> = {
      id: `entry${i}1234567890` as AuditLogDoc['id'],
      scopeKey: 'workspace-test',
      seq: i + 1,
      criticality: 'best-effort',
      at: new Date('2024-01-01'),
      actor: { type: 'user', id: 'hashed-uid' },
      action: 'auth.login',
      target: { type: 'user', id: 'target' },
      traceId: 'a'.repeat(32),
      prevHash,
      schemaVersion: 1,
    };
    const hash = sha256(auditHashInput(base, prevHash));
    entries.push({ ...base, hash });
  }
  return entries;
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Audit log chain', () => {
  describe('auditHashInput', () => {
    it('includes nested actor and target fields in the canonical hash input', () => {
      const [entry] = buildChain(1);
      expect(entry).toBeDefined();
      if (!entry) return;
      const { hash: _hash, ...base } = entry;
      const actorChanged = {
        ...base,
        actor: { ...base.actor, id: 'different-actor' },
      };
      const targetChanged = {
        ...base,
        target: { ...base.target, id: 'different-target' },
      };
      expect(auditHashInput(actorChanged, base.prevHash)).not.toBe(
        auditHashInput(base, base.prevHash)
      );
      expect(auditHashInput(targetChanged, base.prevHash)).not.toBe(
        auditHashInput(base, base.prevHash)
      );
    });
  });

  describe('verifyAuditChain', () => {
    it('verifies a valid chain of 1', () => {
      const chain = buildChain(1);
      expect(verifyAuditChain(chain, sha256)).toEqual({ valid: true });
    });

    it('verifies a valid chain of 5', () => {
      const chain = buildChain(5);
      expect(verifyAuditChain(chain, sha256)).toEqual({ valid: true });
    });

    it('verifies empty chain', () => {
      expect(verifyAuditChain([], sha256)).toEqual({ valid: true });
    });

    it('detects tampering in first entry', () => {
      const chain = buildChain(3);
      const tampered = [...chain];
      const first = tampered[0];
      if (first) {
        tampered[0] = { ...first, action: 'admin.kill_switch' };
      }
      const result = verifyAuditChain(tampered, sha256);
      expect(result.valid).toBe(false);
      expect(result.firstInvalidIndex).toBe(0);
    });

    it('detects tampering in middle entry', () => {
      const chain = buildChain(5);
      const tampered = [...chain];
      const mid = tampered[2];
      if (mid) {
        tampered[2] = { ...mid, action: 'admin.impersonation_started' };
      }
      const result = verifyAuditChain(tampered, sha256);
      expect(result.valid).toBe(false);
      expect(result.firstInvalidIndex).toBeDefined();
    });

    it('detects prevHash mismatch (entry insertion)', () => {
      const chain = buildChain(3);
      // Swap entries 0 and 1 (breaks prevHash chain)
      const swapped = [chain[1]!, chain[0]!, chain[2]!];
      const result = verifyAuditChain(swapped, sha256);
      expect(result.valid).toBe(false);
    });
  });

  describe('IP truncation', () => {
    it('truncates IPv4 last octet', () => {
      expect(truncateIPv4('192.168.1.100')).toBe('192.168.1.0');
    });

    it('truncates IPv4 to .0', () => {
      expect(truncateIPv4('10.0.0.1')).toBe('10.0.0.0');
    });

    it('returns input unchanged if not valid 4-part IPv4', () => {
      expect(truncateIPv4('not-an-ip')).toBe('not-an-ip');
    });

    it('truncates IPv6 to first 48 bits', () => {
      const result = truncateIPv6('2001:db8:1:2:3:4:5:6');
      expect(result).toBe('2001:db8:1::');
    });

    describe('truncateIp', () => {
      it('truncates standard IPv4 addresses', () => {
        expect(truncateIp('1.2.3.4')).toBe('1.2.3.0');
        expect(truncateIp('192.168.1.254')).toBe('192.168.1.0');
        expect(truncateIp('10.0.0.1')).toBe('10.0.0.0');
      });

      it('truncates IPv6 addresses to first 48 bits', () => {
        expect(truncateIp('2001:db8:85a3:8d3:1319:8a2e:370:7348')).toBe('2001:db8:85a3::');
        expect(truncateIp('2001:db8:1:2:3:4:5:6')).toBe('2001:db8:1::');
      });

      it('truncates IPv4-mapped IPv6 addresses', () => {
        expect(truncateIp('::ffff:1.2.3.4')).toBe('1.2.3.0');
        expect(truncateIp('::ffff:192.0.2.128')).toBe('192.0.2.0');
      });

      it('returns undefined for garbage or invalid input', () => {
        expect(truncateIp(undefined)).toBeUndefined();
        expect(truncateIp(null)).toBeUndefined();
        expect(truncateIp('')).toBeUndefined();
        expect(truncateIp('   ')).toBeUndefined();
        expect(truncateIp('not-an-ip')).toBeUndefined();
        expect(truncateIp('999.999.999.999')).toBeUndefined();
        expect(truncateIp('1.2.3')).toBeUndefined();
        expect(truncateIp('1.2.3.4.5')).toBeUndefined();
      });
    });

    it('handles sparse array gracefully in verifyAuditChain', () => {
      const chain = buildChain(2);
      const sparse = [chain[0]!, undefined as any, chain[1]!];
      const result = verifyAuditChain(sparse, sha256);
      expect(result.valid).toBe(true);
    });
  });
});

