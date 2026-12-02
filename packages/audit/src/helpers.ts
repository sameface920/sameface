/**
 * Audit Helper Functions
 *
 * Pure functions for audit operations: hashing, IP truncation,
 * PII redaction, scope key derivation, and ID generation.
 */
import { createHash, createHmac } from 'node:crypto';
import { AUDIT_DIFF_MAX_BYTES } from '@sameface/shared/limits';

/**
 * HMAC hash salt for actor ID obfuscation
 */
export const AUDIT_HMAC_SALT = process.env.AUDIT_HMAC_SALT || 'sameface-audit-hmac-salt';

/**
 * Deterministically hashes a UID for privacy-preserving logs.
 */
export function hashActorId(uid: string, salt = AUDIT_HMAC_SALT): string {
  return createHmac('sha256', salt)
    .update(uid)
    .digest('hex')
    .slice(0, 16);
}

/**
 * Generates a scope key from context.
 * Workspace actions → workspaceId
 * Platform actions → "platform" or "platform-shard-N"
 */
export function getScopeKey(context: {
  workspaceId?: string;
  actorId?: string;
  isPlatformAction?: boolean;
  shardCount?: number;
  hashSalt?: string;
}): string {
  if (context.workspaceId) return context.workspaceId;
  if (!context.isPlatformAction) return 'platform';

  const shardCount = context.shardCount ?? 1;
  if (context.shardCount && context.shardCount > 1 && context.actorId) {
    const shard = hashActorId(context.actorId, context.hashSalt).charCodeAt(0) % context.shardCount;
    return `platform-shard-${shard}`;
  }
  return 'platform';
}

/**
 * Generates the entry ID: {scopeKey}-{seq padded to 12 digits}
 */
export function generateEntryId(scopeKey: string, seq: number): string {
  const prefix = /^[A-Za-z0-9_-]{1,50}$/.test(scopeKey)
    ? scopeKey
    : createHash('sha256').update(scopeKey).digest('hex').slice(0, 40);
  return `${prefix}-${String(seq).padStart(12, '0')}`;
}

/**
 * Computes SHA-256 hash of canonical string input.
 */
export async function sha256(input: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Computes the tamper-evident hash for an audit log entry.
 *
 * hash = sha256(canonicalJSON(entryWithoutHash) + "|" + (prevHash ?? ""))
 *
 * This is a pure function. The actual sha256 is computed by the caller
 * to avoid importing crypto here (edge-runtime compat).
 *
 * Returns the canonical string input that the caller should hash.
 */
export function auditHashInput(
  entry: Record<string, unknown>,
  prevHash: string | null
): string {
  // Recursively sort object keys so nested actor/target fields are included
  // deterministically as well as top-level fields.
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
 * Computes SHA-256 hash of input string.
 */
export async function computeHash(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Verifies a chain of audit log entries.
 *
 * Returns true if the chain is intact, false if any entry has been tampered with.
 *
 * @param entries Entries in ascending chronological order.
 * @param hashFn A pure (input: string) => string sha256 hex function.
 */
export async function verifyAuditChain(
  entries: ReadonlyArray<Record<string, unknown>>,
  hashFn: (input: string) => Promise<string>
): Promise<{ valid: boolean; firstInvalidIndex?: number }> {
  let prevHash: string | null = null;

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (entry === undefined) continue;

    if (entry.prevHash !== prevHash) {
      return { valid: false, firstInvalidIndex: i };
    }

    const { hash, ...rest } = entry as Record<string, unknown>;
    const expectedHash = await hashFn(auditHashInput(rest as Record<string, unknown>, prevHash));

    if (hash !== expectedHash) {
      return { valid: false, firstInvalidIndex: i };
    }

    prevHash = hash as string;
  }

  return { valid: true };
}

/**
 * Truncates an IPv4 address: zeroes the last octet.
 * "1.2.3.4" → "1.2.3.0"
 */
export function truncateIPv4(ip: string): string {
  const parts = ip.split('.');
  if (parts.length !== 4) return ip;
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

/**
 * Redacts PII from an object based on field allow-list.
 * Mutates the input object.
 */
export function redactPii(
  obj: Record<string, unknown>,
  allowedFields: string[] = []
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (allowedFields.includes(key)) {
      result[key] = value;
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      // Recursively redact nested objects (shallow only for now)
      result[key] = '[REDACTED]';
    } else if (Array.isArray(value)) {
      // Arrays: keep but limit size
      result[key] = value.slice(0, 10);
    } else {
      result[key] = '[REDACTED]';
    }
  }

  return result;
}

/**
 * Redacts PII from before/after diff objects based on action redaction profile.
 * Returns canonical JSON string suitable for storage (bounded by AUDIT_DIFF_MAX_BYTES).
 */
export function redactDiff(
  obj: unknown,
  redactionProfile: 'minimal' | 'standard' | 'full' | 'admin'
): string {
  const sensitiveKey = /(email|phone|mobile|password|secret|token|authorization|cookie|api.?key|address|ip|ssn|birth|payment|card)/i;
  const redact = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.slice(0, 50).map(redact);
    if (value && typeof value === "object") {
      const result: Record<string, unknown> = {};
      for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        result[key] = sensitiveKey.test(key) ? "[REDACTED]" : redact(child);
      }
      return result;
    }
    if (typeof value === "string" && value.length > 2000) return value.slice(0, 2000) + "[TRUNCATED]";
    return value;
  };
  let serialized: string;
  try {
    serialized = JSON.stringify(redact(obj));
  } catch {
    serialized = JSON.stringify({ _redacted: true, reason: "serialization_failed" });
  }
  if (Buffer.byteLength(serialized, "utf8") > AUDIT_DIFF_MAX_BYTES) {
    return JSON.stringify({ _truncated: true, originalBytes: Buffer.byteLength(serialized, "utf8") });
  }
  return serialized;
}

/**
 * Generates a random ID for audit keys and outbox entries.
 */
export function generateId(): string {
  return crypto.randomUUID();
}

/**
 * Validates an actor reference (must be opaque/HMAC, not an email).
 */
export function validateActorRef(ref: string): { valid: boolean; error?: string } {
  if (!ref || typeof ref !== 'string') {
    return { valid: false, error: 'Actor ref must be a non-empty string' };
  }
  if (ref.includes('@') || ref.includes('.')) {
    return { valid: false, error: 'Actor ref must be opaque/HMAC, not an email or UID' };
  }
  if (ref.length > 128) {
    return { valid: false, error: 'Actor ref exceeds max length (128)' };
  }
  return { valid: true };
}

/**
 * Validates an idempotency key.
 */
export function validateIdempotencyKey(key: string): { valid: boolean; error?: string } {
  if (!key || typeof key !== 'string') {
    return { valid: false, error: 'Idempotency key must be a non-empty string' };
  }
  if (key.length > 128) {
    return { valid: false, error: 'Idempotency key exceeds max length (128)' };
  }
  return { valid: true };
}