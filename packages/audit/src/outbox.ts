/** Durable best-effort audit retry record. */
import type { AuditInput } from "./writer.js";

export interface AuditOutboxDocument {
  id: string;
  payload: AuditInput;
  attempts: number;
  nextAttemptAt: Date;
  lastError?: string;
  deadLettered: boolean;
  deadLetteredAt?: Date;
  createdAt: Date;
}
