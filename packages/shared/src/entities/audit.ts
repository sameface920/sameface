/**
 * Audit Log entity — Firestore path: auditLogs/{auditId}
 *
 * APPEND-ONLY. No update or delete schemas.
 *
 * Tamper-evidence chain: each entry contains a prevHash and hash field.
 * hash = sha256(canonical(entry without hash) + prevHash)
 *
 * PII handling:
 *   - Full IPs are NEVER stored. IPv4: drop last octet. IPv6: keep first 48 bits.
 *   - Actor IDs are hashed or opaque.
 *   - before/after diffs are run through redactPii() before storage.
 */
import { z } from 'zod';
import {
  AuditIdSchema,
  WorkspaceIdSchema,
} from '../primitives/ids.js';
import { TimestampSchema } from '../primitives/timestamps.js';
import { sha256Schema, traceIdSchema, requestIdSchema } from '../primitives/strings.js';
import { ActorTypeSchema, RoleSchema } from '../enums/index.js';
import { UserAgentFamilySchema } from '../enums/statuses.js';
import { SCHEMA_VERSION_CURRENT, AUDIT_DIFF_MAX_BYTES } from '../limits.js';

// ---------------------------------------------------------------------------
// Criticality
// ---------------------------------------------------------------------------

export const CRITICALITY = ['critical', 'best-effort'] as const;

export const CriticalitySchema = z.enum(CRITICALITY).describe(
  'Audit criticality: critical = fail-closed (same transaction), best-effort = async outbox'
);

export type Criticality = z.infer<typeof CriticalitySchema>;

// ---------------------------------------------------------------------------
// Action metadata registry
// ---------------------------------------------------------------------------

export type RedactionProfile = 'minimal' | 'standard' | 'full' | 'admin';

export interface AuditActionMeta {
  name: string;
  criticality: Criticality;
  requiresReason: boolean;
  redactionProfile: RedactionProfile;
  description: string;
}

export const AUDIT_ACTIONS = [
  'auth.login',
  'auth.session.revoked',
  'member.invited',
  'member.role_changed',
  'member.removed',
  'character.locked',
  'project.deleted',
  'job.cancelled',
  'credits.adjusted',
  'billing.refund',
  'admin.kill_switch',
  'admin.impersonation_started',
  'data.export_requested',
  'data.deleted',
  'moderation.decision',
  'plan.changed',
  'user.created',
  'workspace.created',
] as const;

export const AUDIT_ACTION_META: Record<AuditAction, AuditActionMeta> = {
  'auth.login': { name: 'User login', criticality: 'best-effort', requiresReason: false, redactionProfile: 'minimal', description: 'User signed in' },
  'auth.session.revoked': { name: 'Session revoked', criticality: 'critical', requiresReason: true, redactionProfile: 'standard', description: 'All user sessions revoked' },
  'member.invited': { name: 'Member invited', criticality: 'critical', requiresReason: true, redactionProfile: 'standard', description: 'Member invited to workspace' },
  'member.role_changed': { name: 'Member role changed', criticality: 'critical', requiresReason: true, redactionProfile: 'standard', description: 'Member role changed' },
  'member.removed': { name: 'Member removed', criticality: 'critical', requiresReason: true, redactionProfile: 'standard', description: 'Member removed from workspace' },
  'character.locked': { name: 'Character locked', criticality: 'critical', requiresReason: true, redactionProfile: 'standard', description: 'Character design locked for rendering' },
  'project.deleted': { name: 'Project deleted', criticality: 'critical', requiresReason: true, redactionProfile: 'full', description: 'Project permanently deleted' },
  'job.cancelled': { name: 'Job cancelled', criticality: 'best-effort', requiresReason: false, redactionProfile: 'minimal', description: 'Render job cancelled' },
  'credits.adjusted': { name: 'Credits adjusted', criticality: 'critical', requiresReason: true, redactionProfile: 'admin', description: 'Workspace credits manually adjusted' },
  'billing.refund': { name: 'Billing refund', criticality: 'critical', requiresReason: true, redactionProfile: 'admin', description: 'Refund issued' },
  'admin.kill_switch': { name: 'Admin kill switch', criticality: 'critical', requiresReason: true, redactionProfile: 'admin', description: 'Platform kill switch activated' },
  'admin.impersonation_started': { name: 'Admin impersonation', criticality: 'critical', requiresReason: true, redactionProfile: 'admin', description: 'Admin started impersonating user' },
  'data.export_requested': { name: 'Data export requested', criticality: 'critical', requiresReason: false, redactionProfile: 'full', description: 'User requested data export' },
  'data.deleted': { name: 'Data deleted', criticality: 'critical', requiresReason: true, redactionProfile: 'full', description: 'User data deleted per GDPR/privacy request' },
  'moderation.decision': { name: 'Moderation decision', criticality: 'critical', requiresReason: true, redactionProfile: 'standard', description: 'Content moderation decision' },
  'plan.changed': { name: 'Plan changed', criticality: 'critical', requiresReason: true, redactionProfile: 'admin', description: 'Workspace plan changed' },
  'user.created': { name: 'User created', criticality: 'critical', requiresReason: false, redactionProfile: 'minimal', description: 'New user account created' },
  'workspace.created': { name: 'Workspace created', criticality: 'critical', requiresReason: false, redactionProfile: 'minimal', description: 'New workspace created' },
} as const;

export const AuditActionSchema = z.enum(AUDIT_ACTIONS).describe(
  'Typed audit action. Never use string literals outside this registry.'
);

export type AuditAction = z.infer<typeof AuditActionSchema>;

// ---------------------------------------------------------------------------
// Actor sub-schema
// ---------------------------------------------------------------------------

export const AuditActorSchema = z
  .object({
    type: ActorTypeSchema,
    id: z.string().max(128).describe('Hashed or opaque actor ID. Never plaintext UID in audit.'),
    role: RoleSchema.optional().describe('Actor role at the time of the action.'),
  })
  .describe('Audit actor (hashed/opaque, never plaintext UID).');

// ---------------------------------------------------------------------------
// Target sub-schema
// ---------------------------------------------------------------------------

export const AuditTargetSchema = z
  .object({
    type: z
      .string()
      .max(64)
      .describe('Entity type (e.g., "user", "workspace", "character").'),
    id: z.string().max(128).describe('Target entity ID.'),
    workspaceId: WorkspaceIdSchema.optional().describe('Workspace context.'),
  })
  .describe('The entity affected by the audit action.');

// ---------------------------------------------------------------------------
// Stored document (append-only)
// ---------------------------------------------------------------------------

export const AuditLogDocSchema = z
  .object({
    id: AuditIdSchema.describe('Audit log entry identifier. Format: {scopeKey}-{seq:12-digits}'),
    scopeKey: z.string().max(128).describe('Scope key: workspaceId, "platform", or "platform-shard-N"'),
    seq: z.number().int().positive().describe('Monotonically increasing sequence number within scope'),
    at: TimestampSchema.describe('When the action occurred. Server-set.'),
    actor: AuditActorSchema,
    action: AuditActionSchema,
    target: AuditTargetSchema,
    before: z
      .unknown()
      .optional()
      .describe(
        `State before the action (redacted, max ${AUDIT_DIFF_MAX_BYTES} bytes as canonical JSON). Server-set.`
      ),
    after: z
      .unknown()
      .optional()
      .describe(
        `State after the action (redacted, max ${AUDIT_DIFF_MAX_BYTES} bytes as canonical JSON). Server-set.`
      ),
    reason: z
      .string()
      .max(500)
      .optional()
      .describe('Required for admin actions. Human-readable justification.'),
    traceId: traceIdSchema.describe('Distributed trace ID for log correlation.'),
    requestId: requestIdSchema.optional().describe('Request correlation ID.'),
    ipTruncated: z
      .string()
      .max(45)
      .optional()
      .describe(
        'Truncated IP: IPv4 drops last octet (1.2.3.0), IPv6 keeps first 48 bits. Never a full IP. PII.'
      ),
    userAgentFamily: UserAgentFamilySchema.optional().describe(
      'Coarse browser family (not the full user-agent string). PII.'
    ),
    prevHash: sha256Schema
      .nullable()
      .describe('Hash of the previous audit entry (null for first entry).'),
    hash: sha256Schema.describe('SHA-256 of this entry + prevHash for tamper evidence.'),
    criticality: CriticalitySchema.describe('Audit criticality: critical = fail-closed, best-effort = async'),
    schemaVersion: z
      .number()
      .int()
      .positive()
      .describe(`Schema version. Current: ${SCHEMA_VERSION_CURRENT}.`),
  })
  .describe('Audit log entry (Firestore: auditLogs/{auditId}). Append-only.');

export type AuditLogDoc = z.infer<typeof AuditLogDocSchema>;

// ---------------------------------------------------------------------------
// Server-only fields (entire document is server-only)
// ---------------------------------------------------------------------------

export const AUDIT_SERVER_ONLY_FIELDS = [
  'id',
  'scopeKey',
  'seq',
  'at',
  'before',
  'after',
  'traceId',
  'requestId',
  'prevHash',
  'hash',
  'criticality',
  'schemaVersion',
] as const;

// ---------------------------------------------------------------------------
// PII fields
// ---------------------------------------------------------------------------

export const AUDIT_PII_FIELDS = [
  'actor.id',
  'ipTruncated',
  'userAgentFamily',
  'requestId',
  'traceId',
] as const;

// ---------------------------------------------------------------------------
// computeAuditHash — pure, deterministic
// ---------------------------------------------------------------------------

/**
 * Computes the tamper-evident hash for an audit log entry.
 *
 * hash = sha256(canonicalJSON(entryWithoutHash) + "|" + (prevHash ?? ""))
 *
 * This is a pure function. The actual sha256 is computed by the caller
 * (server or test) to avoid importing crypto here (edge-runtime compat).
 *
 * Returns the canonical string input that the caller should hash.
 */
export function auditHashInput(
  entry: Omit<AuditLogDoc, 'hash'>,
  prevHash: string | null
): string {
  // Recursively sort keys so nested actor and target data is covered by the hash.
  const canonicalize = (value: unknown): unknown => {
    if (value instanceof Date) return value.toISOString();
    if (Array.isArray(value)) return value.map(canonicalize);
    if (value && typeof value === "object") {
      const record = value as Record<string, unknown>;
      return Object.fromEntries(
        Object.keys(record).sort().map((key) => [key, canonicalize(record[key])])
      );
    }
    return value;
  };
  const stable = JSON.stringify(canonicalize(entry));
  return `${stable}|${prevHash ?? ""}`;
}

/**
 * Verifies a chain of audit log entries.
 *
 * Returns true if the chain is intact, false if any entry has been tampered with
 * (requires the caller to supply a hash function for edge-runtime compat).
 *
 * @param entries Entries in ascending chronological order.
 * @param hashFn A pure (input: string) => string sha256 hex function.
 */
export function verifyAuditChain(
  entries: ReadonlyArray<AuditLogDoc>,
  hashFn: (input: string) => string
): { valid: boolean; firstInvalidIndex?: number } {
  let prevHash: string | null = null;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry === undefined) continue;

    if (entry.prevHash !== prevHash) {
      return { valid: false, firstInvalidIndex: i };
    }

    const { hash, ...rest } = entry;
    const expectedHash = hashFn(auditHashInput(rest, prevHash));

    if (hash !== expectedHash) {
      return { valid: false, firstInvalidIndex: i };
    }

    prevHash = hash;
  }

  return { valid: true };
}

// ---------------------------------------------------------------------------
// IP truncation helpers (pure)
// ---------------------------------------------------------------------------

/**
 * Truncates an IPv4 address: zeroes the last octet.
 * "1.2.3.4" → "1.2.3.0"
 */
export function truncateIPv4(ip: string): string {
  const parts = ip.split('.');
  if (parts.length !== 4) return ip; // not v4
  return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
}

/**
 * Truncates an IPv6 address: keeps only the first 48 bits (3 groups).
 * "2001:db8:1:2:3:4:5:6" → "2001:db8:0001::"
 */
export function truncateIPv6(ip: string): string {
  const expanded = ip.split(':').slice(0, 3);
  return `${expanded.join(':')}::`;
}

/**
 * Truncate an IP address for privacy-safe storage:
 * - IPv4: drops last octet (e.g. "1.2.3.4" -> "1.2.3.0")
 * - IPv6: keeps first 48 bits (first 3 hextets, e.g. "2001:db8:1:2:3:4:5:6" -> "2001:db8:1::")
 * - IPv4-mapped IPv6: "::ffff:1.2.3.4" -> "1.2.3.0"
 * - Garbage / invalid input: returns undefined
 */
export function truncateIp(ip: string | undefined | null): string | undefined {
  if (!ip || typeof ip !== 'string') return undefined;
  const trimmed = ip.trim();
  if (!trimmed) return undefined;

  // IPv4-mapped IPv6 (::ffff:192.0.2.1 or ::ffff:1.2.3.4)
  const v4Mapped = trimmed.match(/^::ffff:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/i);
  const candidate = v4Mapped ? v4Mapped[1]! : trimmed;

  // IPv4 validation and truncation
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(candidate)) {
    const octets = candidate.split('.').map(Number);
    if (octets.every((o) => !isNaN(o) && o >= 0 && o <= 255)) {
      return `${octets[0]}.${octets[1]}.${octets[2]}.0`;
    }
    return undefined;
  }

  // IPv6 validation and truncation
  if (candidate.includes(':')) {
    // Cannot have multiple double colons
    if ((candidate.match(/::/g) || []).length > 1) return undefined;
    const parts = candidate.split(':');
    const validHex = parts.every((p) => p === '' || /^[0-9a-fA-F]{1,4}$/.test(p));
    if (!validHex || parts.length < 3 || parts.length > 8) return undefined;

    const nonZeroGroups: string[] = [];
    for (const p of parts) {
      if (p !== '') nonZeroGroups.push(p);
      if (nonZeroGroups.length === 3) break;
    }
    if (nonZeroGroups.length >= 1) {
      return `${nonZeroGroups.slice(0, 3).join(':')}::`;
    }
    return undefined;
  }

  return undefined;
}
