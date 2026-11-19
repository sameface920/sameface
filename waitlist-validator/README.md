# Waitlist Validator — Enterprise Vid.AI Edition

High-converting, enterprise-grade waitlist validation platform for testing two viral AI SaaS concepts before writing a single line of backend product code:

- **`/mascot`** — **SameFace**: Consistent AI cartoon characters across infinite episodes for YouTubers & faceless channels.
- **`/bhasha`** — **BhashaToons**: AI Indic cartoon videos in 14+ regional languages with lip-sync.
- **`/admin`** — Password-protected analytics console with conversion rates, price willingness, live search, Google Sheets CSV export, and Google Workspace sync.
- **`/`** — Vid.AI styled launchpad and internal chooser.

---

## 🚀 Design & Marketing Architecture

1. **Vid.AI Visual Aesthetics**:
   - High-contrast pitch black (`#000000` / `#070b17`) design system.
   - Ambient electric blue (`#38bdf8`) and amber (`#f59e0b`) radial glows.
   - Interactive spinning conic-gradient prompt generator (`.home-spin`).
   - Layered video mockups: 16:9 widescreen player + 9:16 vertical Shorts/Reels phone mockup with 100% Mascot DNA lock badge.
   - Infinite testimonial marquee with real creator reviews and dynamic blur edges.
   - Comprehensive multi-channel social distribution suite (YouTube, Instagram Reels, TikTok, Facebook Reels, WhatsApp/X).

2. **Advanced Conversion & Scarcity Psychology**:
   - **Dynamic Founder Pass Scarcity Bar**: Tracks live slots (e.g. 953/1,000 claimed, 47 left).
   - **VIP Founder Pass Ticket Generator**: Generates customized certificates with codes (`SF-VIP-xxx` or `BHARAT-VIP-xxx`).
   - **50% Lifetime Founder Discount Lock**: Instant 1-click code copy (`FOUNDER50` / `BHARAT50`) + 1,000 bonus generation credits.
   - **Live Social Proof Toasts**: Non-intrusive rotating notifications showing recent signups (e.g. *"A creator from Mumbai just joined..."*).

3. **Google Workspace Integration (`work@sameface.in`)**:
   - Automatic server-side lead routing via `/api/waitlist`.
   - Admin panel direct synchronization badge for `work@sameface.in`.
   - Ready-to-deploy Google Apps Script (`google-workspace-sync.gs`) to instantly append leads into Google Sheets and trigger email notifications to `work@sameface.in`.
   - 1-click "Export to Google Sheets CSV" button in `/admin`.

---

## 🛠️ Google Workspace & Google Sheets Setup

To have every signup saved directly in your Google Workspace:

1. Open **Google Sheets** while logged into your workspace (`work@sameface.in`).
2. Go to **Extensions** → **Apps Script**.
3. Open `google-workspace-sync.gs` in this repository, copy the entire script, and paste it into the Apps Script editor.
4. Click **Deploy** → **New deployment**:
   - **Select type**: Web app
   - **Execute as**: Me (`work@sameface.in`)
   - **Who has access**: Anyone
5. Copy the generated Web App URL and add it to your `.env.local` or Vercel Environment Variables:
   ```env
   GOOGLE_WORKSPACE_WEBHOOK_URL="https://script.google.com/macros/s/..."
   GOOGLE_WORKSPACE_EMAIL="work@sameface.in"
   ```
6. Every signup will automatically append a new row in your sheet and email `work@sameface.in`!

---

## 💻 Tech Stack & Local Setup

- **Next.js 16** (App Router & Turbopack)
- **Tailwind CSS v4** + Vanilla CSS animations
- **Firebase Firestore** (signups, page views, and pricing votes)
- **Vercel** (deployment target)

```bash
# Install dependencies
npm install

# Start local development server (runs on http://localhost:3000)
npm run dev

# Run production build validation
npm run build
```

---

## 🔑 Admin Console

Visit `http://localhost:3000/admin` and enter the configured admin password (default: `admin123` in `.env.local`). View real-time visitor stats, signups, traffic sources, pricing tier picks, and export to CSV.

---

## 🛡️ Sentry Error Monitoring & Distributed Tracing

Sameface uses an enterprise-grade Sentry integration covering both the Next.js App Router web application (`sameface-n0`) and the Cloud Run worker (`sameface-worker`).

### 1. Sentry Projects Setup
1. Log into [Sentry.io](https://sentry.io/) and create or select the organization:
   - **Organization Slug**: `sameface-ai`
2. Create two projects:
   - **Web App**: Platform `Next.js`, Project Slug: `sameface-n0`
   - **Cloud Run Worker**: Platform `Node.js`, Project Slug: `sameface-worker`
3. Generate an Auth Token:
   - Go to **User Settings** → **API** → **Auth Tokens** (or **Org Settings** → **Custom Integrations** / **Internal Integrations**).
   - Create a token with permissions: `project:releases`, `org:read`, `event:read`.

### 2. Environment Variables Placement
| Variable | Where to Configure | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SENTRY_DSN` | `.env.local` / Vercel / Staging | Public DSN for web app. Leave empty locally to disable Sentry. |
| `NEXT_PUBLIC_APP_ENV` | `.env.local` / Vercel / Staging | Environment tag (`development`, `staging`, `production`). |
| `SENTRY_AUTH_TOKEN` | GitHub Secrets / Vercel Env | Auth token for sourcemap uploads during production builds. |
| `SENTRY_ORG` | GitHub Variables / `.env.local` | Sentry organization slug (`sameface-ai`). |
| `SENTRY_PROJECT` | GitHub Variables / `.env.local` | Sentry web project slug (`sameface-n0`). |
| `SENTRY_SALT` | Vercel / Cloud Run Secrets | Server-side salt used for SHA-256 user ID & workspace ID pseudonymization. |
| `SENTRY_DSN_WORKER` | Cloud Run Environment | DSN for background worker (`sameface-worker`). |
| `APP_ENV` | Cloud Run Environment | Worker environment (`staging`, `production`). |
| `GIT_SHA` | Cloud Run / CI/CD | Commit SHA for worker release tracking. |

### 3. Verification & Diagnostic Testing
- **Local Development without DSN**:
  - Clear `NEXT_PUBLIC_SENTRY_DSN` from `.env.local`.
  - Start the app: `npm run dev`. Sentry is completely disabled and the app runs without any external logging.
- **Staging Test Page**:
  - Visit `/sentry-test` in staging/dev.
  - Click **Trigger Client Error** to verify client-side exception capture with Session Replay.
  - Click **Trigger Server Error** to verify Next.js App Router server runtime capture.
- **Production Safety (404 Verification)**:
  - In production (`NEXT_PUBLIC_APP_ENV=production`), requesting `/api/sentry-test` or `/sentry-test` returns an immediate `404 Not Found`.
- **Worker Verification**:
  - Run `node apps/worker/dist/test-worker.js` to verify:
    1. Successful jobs complete normally.
    2. Expected policy rejections (`InsufficientCreditsError`) are bypassed and NOT captured as errors.
    3. Retryable transient errors (`attempt < maxRetries`) are captured with `level: warning`.
    4. Final fatal failures (`attempt >= maxRetries`) are captured with `level: error`.
    5. Distributed traces continue across queue messages (`sentry-trace` + `baggage`).
- **Privacy & PII Scrubbing**:
  - In Sentry Dashboard, inspect any received event:
    - User ID is a 64-character SHA-256 salted hash (e.g. `e3b0c44298fc1c149afbf4c8...`).
    - Email, user name, IP address, and cookie headers are stripped.
    - Session replay has all text and inputs masked (`maskAllText: true`, `maskAllInputs: true`).
- **Source Maps Protection**:
  - `deleteSourcemapsAfterUpload: true` ensures `.map` files are deleted from the final production bundle and never served publicly.

### 4. Auth Token Rotation Procedure
1. In Sentry, navigate to **Settings** → **Auth Tokens**.
2. Create a new token named `github-actions-ci-v2` with `project:releases` scope.
3. Update repository secret in GitHub:
   - Go to **GitHub Repository** → **Settings** → **Secrets and variables** → **Actions**.
   - Update `SENTRY_AUTH_TOKEN` with the new value.
4. Update Vercel project environment variables (if configured in Vercel UI).
5. Trigger a deployment or commit to verify successful build and sourcemap upload.
6. Delete the old expired token in Sentry dashboard.

### 5. Manual Sentry Alert Rules (Dashboard Configuration)
Configure these rules in **Sentry Dashboard** → **Alerts** → **Create Alert**:

1. **New Issue in Production**:
   - **Type**: Issue Alert
   - **Environment**: `production`
   - **When**: An issue is first seen
   - **Actions**: Send an email notification to engineering team (`work@sameface.in`).
2. **Issue Regression & Error Spike**:
   - **Type**: Metric Alert
   - **Condition**: Number of events is 100% higher than the previous 1 hour baseline.
   - **Actions**: Trigger critical alert email.
3. **Credit Ledger Critical Step Failure (Financial Safety)**:
   - **Type**: Issue Alert
   - **Environment**: `production`, `staging`
   - **Filter by Tag**: `step:reserve` OR `step:commit` OR `step:release` OR `ledger_critical:true`
   - **When**: Any event is captured with these tags.
   - **Actions**: Immediate high-priority notification to lead engineer (financial transaction failure).

