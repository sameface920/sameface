/**
 * Audit Writer Configuration
 *
 * Centralized configuration for the audit writer.
 */
import type { Firestore } from 'firebase-admin/firestore';

export interface AuditWriterConfig {
  /** Firestore instance (Admin SDK) */
  db: Firestore;
  /** Clock function for timestamps (defaults to Date.now) */
  clock?: () => Date;
  /** HMAC salt for actor ID hashing (defaults to env var) */
  hashSalt?: string;
  /** Logger instance (defaults to console) */
  logger?: {
    info: (msg: string, meta?: Record<string, unknown>) => void;
    warn: (msg: string, meta?: Record<string, unknown>) => void;
    error: (msg: string, meta?: Record<string, unknown>) => void;
  };
  /** Shard count for platform scope (default: 1) */
  platformShardCount?: number;
  /** Checkpoint interval (entries per checkpoint, default: 500) */
  checkpointInterval?: number;
  /** Max retry attempts for outbox (default: 5) */
  maxOutboxRetries?: number;
  /** Base backoff delay for outbox retries (ms, default: 1000) */
  outboxBaseDelayMs?: number;
  /** Max outbox batch size (default: 100) */
  outboxBatchSize?: number;
}

export const DEFAULT_CONFIG: Required<Omit<AuditWriterConfig, 'db'>> = {
  clock: () => new Date(),
  hashSalt: process.env.AUDIT_HASH_SALT || 'sameface-audit-hash-salt',
  logger: {
    info: (msg, meta) => console.log(JSON.stringify({ level: 'info', message: msg, ...meta })),
    warn: (msg, meta) => console.warn(JSON.stringify({ level: 'warn', message: msg, ...meta })),
    error: (msg, meta) => console.error(JSON.stringify({ level: 'error', message: msg, ...meta })),
  },
  platformShardCount: 1,
  checkpointInterval: 500,
  maxOutboxRetries: 5,
  outboxBaseDelayMs: 1000,
  outboxBatchSize: 100,
};

export function createAuditConfig(config: AuditWriterConfig): Required<AuditWriterConfig> {
  return {
    ...DEFAULT_CONFIG,
    ...config,
    clock: config.clock ?? DEFAULT_CONFIG.clock,
    hashSalt: config.hashSalt ?? DEFAULT_CONFIG.hashSalt,
    logger: config.logger ?? DEFAULT_CONFIG.logger,
    platformShardCount: config.platformShardCount ?? DEFAULT_CONFIG.platformShardCount,
    checkpointInterval: config.checkpointInterval ?? DEFAULT_CONFIG.checkpointInterval,
    maxOutboxRetries: config.maxOutboxRetries ?? DEFAULT_CONFIG.maxOutboxRetries,
    outboxBaseDelayMs: config.outboxBaseDelayMs ?? DEFAULT_CONFIG.outboxBaseDelayMs,
    outboxBatchSize: config.outboxBatchSize ?? DEFAULT_CONFIG.outboxBatchSize,
  };
}