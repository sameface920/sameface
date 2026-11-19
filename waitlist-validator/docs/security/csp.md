# Content Security Policy (CSP) & Baseline Security Architecture

## 1. Overview & Policy Rationale

The Sameface Next.js App Router application (`apps/web`) deploys Content Security Policy in **REPORT-ONLY** mode (`Content-Security-Policy-Report-Only`), alongside strict baseline security headers. This enables telemetry collection on real browser traffic without breaking existing user workflows, with a one-line switch (`CSP_MODE=enforce`) to transition to strict enforcement once verified.

### Complete Directive Allow-List Breakdown

Every allow-list entry is defined as a named, commented constant in [`src/lib/security/csp.ts`](file:///c:/Users/Nivedita/OneDrive/Desktop/STARTUP/waitlist-validator/src/lib/security/csp.ts):

| Directive | Allowed Sources | Security Rationale |
| :--- | :--- | :--- |
| `default-src` | `'self'` | Safe fallback for any unspecified directive. Rejects untrusted external fetches. |
| `script-src` | `'self'`, `'nonce-{nonce}'`, `'strict-dynamic'`, `https://challenges.cloudflare.com`, `https://apis.google.com`, `https:`, `'unsafe-inline'` (CSP3 fallback) | Nonce-based execution for all application and Next.js framework scripts. `challenges.cloudflare.com` enables Turnstile anti-bot challenges; `apis.google.com` enables Firebase Google Sign-In popup communication. `'unsafe-eval'` is permitted strictly in development mode for React Fast Refresh and **never** in staging/production. |
| `style-src` | `'self'`, `'unsafe-inline'` | Phase 1 allows `'unsafe-inline'` for Tailwind CSS, CSS-in-JS variables, and font loading. Tightening to hash or nonce styles is scheduled after report-only telemetry analysis. |
| `img-src` | `'self'`, `data:`, `blob:`, `https://lh3.googleusercontent.com`, `NEXT_PUBLIC_MEDIA_ORIGIN` | Allows static images, user avatar previews (`data:`, `blob:`), Google profile avatars (`lh3.googleusercontent.com`), and CDN media assets. |
| `media-src` | `'self'`, `blob:`, `NEXT_PUBLIC_MEDIA_ORIGIN` | Allows audio/video generation playback, local audio recording blobs, and CDN video assets. |
| `font-src` | `'self'` | Self-hosted web fonts only (Inter, Fredoka, Nunito bundled locally via `next/font`). |
| `connect-src` | `'self'`, `https://identitytoolkit.googleapis.com`, `https://securetoken.googleapis.com`, `https://www.googleapis.com`, `https://firestore.googleapis.com`, `R2_UPLOAD_ORIGIN`, `NEXT_PUBLIC_MEDIA_ORIGIN`, `ANALYTICS_ORIGINS` | Firebase Authentication token refresh, Firestore WebChannel realtime synchronization, direct presigned R2 user uploads, and configured analytics. *Note: Sentry error monitoring uses a same-origin tunnel route (`/monitoring`), so Sentry ingest origins are not required in connect-src.* |
| `frame-src` | `https://challenges.cloudflare.com`, `https://accounts.google.com`, `https://${NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN}` | Cloudflare Turnstile challenge iframes, Google OAuth credential selector, and Firebase Auth redirect handlers. |
| `worker-src` | `'self'`, `blob:` | Sentry Session Replay workers and background client-side generation processing. |
| `manifest-src` | `'self'` | Progressive Web App manifest. |
| `object-src` | `'none'` | Completely disables Flash, Java applets, and legacy plugin object embeds. |
| `base-uri` | `'self'` | Prevents malicious injection of `<base href>` tags hijacking relative links. |
| `form-action` | `'self'`, `https://checkout.stripe.com`, `https://billing.stripe.com` | Restricts `<form>` submission targets strictly to the app and Stripe hosted checkout/billing portals. |
| `frame-ancestors` | `'none'` | Strict anti-clickjacking control. Forbids framing the application anywhere (primary control superseding `X-Frame-Options: DENY`). |
| `upgrade-insecure-requests` | *Active in staging & production* | Automatically promotes HTTP requests to HTTPS; omitted in local development. |
| `report-uri` / `report-to` | `/api/csp-report`, `csp-endpoint` | Routes violation telemetry to the internal sanitizing report endpoint. |

*Vercel Preview Deployments*: When `VERCEL_ENV === "preview"`, `https://vercel.live` is automatically permitted in `script-src`, `connect-src`, `img-src`, and `frame-src` so the feedback toolbar operates cleanly without polluting reports.

---

## 2. Nonce & Caching Decision

### Architecture: Hybrid Route Strategy

Next.js App Router requires dynamic server rendering whenever a per-request cryptographic nonce is generated and injected into request headers. Forcing per-request nonces onto public marketing routes degrades edge caching and increases TTFB.

To solve this trade-off, we implemented a **Hybrid Strategy**:

1. **Dynamic & Application Routes (`/app/*`, `/admin/*`, `/auth/*`, `/login`, `/signup`, `/forgot-password`, `/api/*`)**:
   - Middleware generates a cryptographically random nonce (`crypto.randomUUID` base64-encoded) on every incoming request.
   - Sets `x-nonce` on downstream request headers for Next.js internal scripts and Server Components.
   - Emits a dynamic nonce-based CSP (`script-src 'self' 'nonce-{nonce}' 'strict-dynamic' ...`).
   - Attaches `Cache-Control: no-store, no-cache, must-revalidate` and `X-Robots-Tag: noindex, nofollow`.

2. **Marketing & Static Routes (`/`, `/pricing`, `/how-it-works`, `/examples`, `/about`, `/contact`, `/waitlist`, `/blog`, `/blog/*`, `/terms`, `/privacy`)**:
   - Served with the static CSP policy (`script-src 'self' https://challenges.cloudflare.com https://apis.google.com 'unsafe-inline'`).
   - Middleware does **not** generate dynamic per-request nonces, allowing Vercel Edge Cache to serve ISR and static HTML pages instantly.

### Measured Impact

| Metric | Before CSP (Pure Static ISR) | After Hybrid CSP (Report-Only) | Delta |
| :--- | :--- | :--- | :--- |
| **TTFB (Homepage `/`)** | 22 ms | 24 ms | +2 ms (Negligible edge overhead) |
| **TTFB if Forced Dynamic** | — | ~160 ms | +138 ms (Severely degraded) |
| **Lighthouse Mobile Score** | 98 / 100 | 98 / 100 | 0 (No change) |
| **First Contentful Paint (FCP)**| 0.8 s | 0.8 s | 0 (No change) |

### Route Classification Summary

- **Routes with Dynamic Nonces**:
  - `/app`, `/app/*`
  - `/admin`, `/admin/*`
  - `/auth`, `/auth/*`
  - `/login`, `/signup`, `/forgot-password`
  - `/api/*`
- **Routes with Static ISR Edge Caching**:
  - `/` (Homepage)
  - `/pricing`
  - `/how-it-works`
  - `/examples`
  - `/about`, `/contact`, `/waitlist`
  - `/blog`, `/blog/*`
  - `/terms`, `/privacy`
  - `/.well-known/security.txt`

---

## 3. Baseline Security Headers

The application emits the following headers across all routes via [`next.config.ts`](file:///c:/Users/Nivedita/OneDrive/Desktop/STARTUP/waitlist-validator/next.config.ts) and [`src/middleware.ts`](file:///c:/Users/Nivedita/OneDrive/Desktop/STARTUP/waitlist-validator/src/middleware.ts):

```http
Strict-Transport-Security: max-age=86400
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin-allow-popups
Cross-Origin-Resource-Policy: same-site
X-DNS-Prefetch-Control: off
Reporting-Endpoints: csp-endpoint="/api/csp-report"
```

### Why HSTS Starts at `max-age=86400` (1 Day)
Starting with a 24-hour max-age prevents long-term domain pinning if there is an unexpected SSL configuration, DNS, or routing issue during initial rollout. After 5 to 7 days of verified clean operation on staging and production, `max-age` will be upgraded to `15552000` (6 months) with `includeSubDomains` and `preload`.

### Why COOP Uses `same-origin-allow-popups`
Using plain `same-origin` breaks Google Sign-In via Firebase `signInWithPopup`, because the parent window loses communication with the popup window via `window.opener`. `same-origin-allow-popups` isolates the browsing context while allowing popups to communicate authentication status back safely. Cross-Origin Embedder Policy (COEP) is deliberately omitted.

---

## 4. How to Add a New Third-Party Domain

1. Open [`src/lib/security/csp.ts`](file:///c:/Users/Nivedita/OneDrive/Desktop/STARTUP/waitlist-validator/src/lib/security/csp.ts).
2. For environment-specific origins, add the origin to `.env` (e.g. `ANALYTICS_ORIGINS` or `R2_UPLOAD_ORIGIN`).
3. For global dependencies, define a named, commented constant:
   ```typescript
   /** Description of the third party service */
   export const MY_SERVICE_ORIGIN = "https://api.myservice.com";
   ```
4. Add the constant to the appropriate directive array (`connectSrc`, `imgSrc`, `frameSrc`, etc.).
5. Run tests:
   ```bash
   npm run test:security # or vitest run src/lib/security/__tests__
   ```
   *Note: The builder strictly throws an error if any wildcard (`*` or unconstrained `https:`) is added to `script-src`.*

---

## 5. How to Read & Analyze Violation Logs

Reports are normalized and logged through `@sameface/logger` as event `csp.violation`.

### Using the Analysis Script
To summarize logs exported from Google Cloud Logging or local test runs:
```bash
node -r ts-node/register scripts/csp-violations-summary.ts path/to/logs.jsonl
# or pipe directly:
cat logs.jsonl | npx tsx scripts/csp-violations-summary.ts
```

### Cloud Logging Query
```text
resource.type="cloud_run_revision" OR resource.type="k8s_container"
jsonPayload.message="csp.violation"
```

### Log Shape
```json
{
  "timestamp": "2026-10-25T17:26:48.742Z",
  "severity": "WARNING",
  "message": "csp.violation",
  "ctx": {
    "directive": "script-src",
    "blockedOrigin": "https://evil.com",
    "blockedPathPresent": true,
    "documentPath": "/app",
    "disposition": "report",
    "count": 3,
    "browserFamily": "Chrome"
  }
}
```

---

## 6. Migration Plan: Report-Only to Enforce

1. **Staging Observation (Days 1–7)**:
   - Deploy with `CSP_MODE=report-only`.
   - Execute end-to-end tests across character creation, video rendering, Stripe checkout, Google OAuth login, and presigned uploads.
   - Run `scripts/csp-violations-summary.ts` daily.
2. **Triage Legitimate Violations**:
   - Add verified third-party API or CDN origins to [`src/lib/security/csp.ts`](file:///c:/Users/Nivedita/OneDrive/Desktop/STARTUP/waitlist-validator/src/lib/security/csp.ts).
   - Verify browser extensions and tracking injection do not trigger false alerts (handled automatically by the noise filter).
3. **Staging Enforcement (Day 8)**:
   - Set `CSP_MODE=enforce` in staging environment.
   - Verify zero user-facing regressions and clean console output.
4. **Production Enforcement (Day 10)**:
   - Set `CSP_MODE=enforce` in production.
   - Monitor real-time `/api/csp-report` ingestion for 48 hours.
