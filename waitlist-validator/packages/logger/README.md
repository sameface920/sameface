# @sameface/logger

Enterprise structured JSON logger with W3C distributed trace correlation, safe-by-default deep PII scrubbing, and Google Cloud Logging compatibility for the Sameface monorepo (`apps/web` and `apps/worker`).

---

## 1. Core Principles

- **Unified Format**: Single consistent JSON schema for Next.js App Router and Cloud Run workers.
- **Trace Continuity**: Every HTTP request, queue message, and background job step carries a W3C `traceparent` so an entire episode can be correlated end-to-end.
- **Zero PII Leakage**: Strict key-based and regex value-based redaction runs on every payload before serialization.
- **Zero Runtime Dependencies**: Pure Node.js standard libraries (`crypto`, `async_hooks`, `http`), keeping package bundle overhead negligible.
- **Never-Throw Guarantee**: Logger operations are wrapped in failsafe guards and will never crash worker threads or web requests.

---

## 2. Log Line Field Dictionary

Every emitted log line in staging and production is a single-line JSON document adhering to the following schema:

| Field | Type | Description |
| :--- | :--- | :--- |
| `timestamp` | `string` | ISO 8601 timestamp in UTC (e.g. `2026-10-23T15:30:00.000Z`). |
| `severity` | `string` | Google Cloud Logging severity: `DEBUG`, `INFO`, `WARNING`, `ERROR`, `CRITICAL`. |
| `level` | `string` | Canonical log level: `debug`, `info`, `warn`, `error`, `fatal`. |
| `message` | `string` | Event name strictly following `domain.action.outcome`. |
| `service` | `string` | Service identifier: `web` or `worker`. |
| `environment` | `string` | Runtime environment: `production`, `staging`, or `development`. |
| `release` | `string` | Git commit SHA (from `VERCEL_GIT_COMMIT_SHA`, `GITHUB_SHA`, or `GIT_SHA`). |
| `traceId` | `string` | 32-character hex W3C distributed trace ID (128 bits). |
| `spanId` | `string` | 16-character hex W3C span ID (64 bits). |
| `requestId` | `string?` | Inbound HTTP request ID (e.g. from `x-request-id`). |
| `userHash` | `string?` | Pseudonymized HMAC-SHA256 hash (16 hex chars) of user UID. Raw UID is never logged. |
| `workspaceId`| `string?` | Workspace identifier. |
| `jobId` | `string?` | Background generation or render job ID (e.g. `job_ep101_abc`). |
| `step` | `string?` | Job step (e.g. `reserve`, `commit`, `release`, `generate`, `render`). |
| `provider` | `string?` | Third-party vendor or internal provider (e.g. `replicate`, `fal-ai`, `openai`). |
| `attempt` | `number?` | Current execution attempt index (1-based). |
| `outcome` | `string?` | Canonical execution status: `success`, `failure`, `retry`, or `skipped`. |
| `durationMs`| `number?` | Operation latency in milliseconds. |
| `costUnits` | `number?` | Billed credit units or tokens consumed. |
| `errorCode` | `string?` | Structured application or vendor error code (e.g. `INSUFFICIENT_CREDITS`). |
| `logging.googleapis.com/trace` | `string?` | Cloud Logging trace link (`projects/${GCP_PROJECT}/traces/${traceId}`). |
| `ctx` | `object` | Deeply scrubbed contextual payload containing all additional fields. |

---

## 3. Event Naming Convention

All event names **must** follow the 3-part lowercase dot notation:

$$\text{domain}.\text{action}.\text{outcome}$$

### Examples
- `credits.reserve.success`
- `credits.reserve.failed`
- `job.step.started`
- `job.step.completed`
- `job.step.retried`
- `job.step.failed`
- `auth.signup.success`
- `auth.session.created`
- `request.access.completed`
- `webhook.stripe.received`

### How to Add a New Event
1. Open [`packages/shared/src/events.ts`](file:///c:/Users/Nivedita/OneDrive/Desktop/STARTUP/waitlist-validator/packages/shared/src/events.ts).
2. Append your new event string into `KNOWN_EVENTS`:
   ```ts
   export const KNOWN_EVENTS = [
     // ... existing events
     "avatar.voice.synthesized",
   ] as const;
   ```
3. TypeScript will provide instant autocomplete and compile-time validation in `logger.info(...)`.

---

## 4. PII Scrubber & Key Redaction

The scrubber operates recursively up to a depth of 6 and enforces safe truncation:

### Default Redacted Keys (Exact and Substring Matching)
`password`, `passwd`, `secret`, `token`, `authorization`, `cookie`, `set-cookie`, `session`, `apikey`, `api_key`, `idtoken`, `refresh`, `bearer`, `signature`, `stripe-signature`, `email`, `phone`, `address`, `ip`, `name`, `displayname`.

### Content Keys (Hash-Preserved)
For large text bodies where repeated content needs correlation without exposing raw text:
`script`, `prompt`, `text`, `content`, `body`, `description`
These are redacted as:
```text
[redacted:len=42,h=3f8a2b1c]
```

### Automatic Value Patterns
- **Emails**: Replaced with `[email]`
- **JWTs**: Three base64url segments replaced with `[jwt]`
- **Bearer Tokens**: Replaced with `[bearer]`
- **Stripe Keys**: `sk_...`, `pk_...`, `whsec_...` replaced with `[stripe-key]`
- **Google / Firebase API Keys**: `AIza...` replaced with `[google-api-key]`
- **Credit Cards**: Luhn-validated 13-19 digit card numbers replaced with `[card]`
- **Signed URLs**: Query strings removed, path preserved (`https://storage.googleapis.com/...?[url-query-removed]`)
- **IP Addresses**: IPv4 last octet masked (`192.168.1.xxx`); IPv6 truncated to 48 bits.

### How to Add Extra Sensitive Keys
In your application initialization code:
```ts
import { addSensitiveKeys } from "@sameface/logger";

addSensitiveKeys(["nationalId", "taxIdentifier", "ssn"]);
```

---

## 5. Usage Guide

### Standard Logging
```ts
import { logger } from "@sameface/logger";

logger.info("credits.reserve.success", {
  costUnits: 50,
  workspaceId: "ws_acme",
  outcome: "success",
});

logger.error("job.step.failed", {
  err: new Error("Socket timeout"),
  jobId: "job_123",
  step: "render",
  outcome: "failure",
});
```

### Child Loggers
```ts
const creditLogger = logger.child({ module: "credits", service: "ledger" });
creditLogger.info("credits.commit.success", { amount: 50 });
```

### Execution Timing
```ts
const result = await logger.time("generation.model.invoked", async () => {
  return await callAiVendor(prompt);
}, { provider: "replicate" });
```

### Context & Distributed Tracing
```ts
import { runWithContext, getTraceId } from "@sameface/logger";

await runWithContext({ traceId: "...", jobId: "job_456" }, async () => {
  // All log lines within this async tree automatically include traceId and jobId
  logger.info("job.step.started", { step: "upscale" });
});

// Retrieve traceId in error pages:
const traceId = getTraceId();
```

---

## 6. Log Querying & Correlation

### In Google Cloud Logging
Query lines across Cloud Run and Cloud Tasks:

```text
# By Trace ID (correlates entire episode across web and worker):
trace="projects/sameface-ai-prod/traces/4bf92f3577b34da6a3ce929d0e0e4736"

# By Job ID:
jsonPayload.jobId="job_ep101_abc"

# By Workspace:
jsonPayload.workspaceId="ws_acme_corp"

# Errors and critical failures:
severity>=ERROR
```

### In Vercel Logs
Query in the Vercel dashboard:
```text
json.traceId:"4bf92f3577b34da6a3ce929d0e0e4736"
json.message:"request.access.failed"
```

---

## 7. Data Retention Policy

- **Operational Raw Logs**: Retained in Cloud Logging / Vercel for **30 to 90 days** in accordance with SOC2 and GDPR compliance.
- **Aggregated Telemetry**: Anonymized metrics, error rates, and duration histograms are retained in Sentry and Cloud Monitoring for **12 months**.
- **No PII Storage**: Because raw personal identifiers are hashed or redacted before writing to stdout, raw log retention poses zero credential or privacy risk.
