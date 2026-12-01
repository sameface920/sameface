# Frozen Waitlist Specification & Inventory

> **CRITICAL RULE**: The existing waitlist page is **LIVE and FROZEN**. It must not change in any way: not one pixel, not one CSS rule it uses, not its HTML, fonts, metadata, behavior, or performance. Treat anything that could affect it as strictly forbidden.

---

## 1. Frozen Routes (FROZEN, DO NOT MODIFY)

The waitlist functionality is exposed on the following routes:
- `/` (`src/app/page.tsx`)
- `/waitlist` (`src/app/waitlist/page.tsx`)
- `/mascot` (`src/app/mascot/page.tsx`)

All three routes render the primary client container `MascotClient` (`src/app/mascot/MascotClient.tsx`) with consistent metadata and structured data (`FAQPage` JSON-LD).

---

## 2. Waitlist Page Files & Imported Components (FROZEN, DO NOT MODIFY)

Every file directly imported and executed by the waitlist routes is frozen. Modifying any of these files is strictly prohibited:

| File Path | Role / Description | Status |
|---|---|---|
| `src/app/page.tsx` | Main landing page rendering `<MascotClient />` | **FROZEN, DO NOT MODIFY** |
| `src/app/waitlist/page.tsx` | `/waitlist` dedicated route rendering `<MascotClient />` | **FROZEN, DO NOT MODIFY** |
| `src/app/mascot/page.tsx` | `/mascot` route rendering `<MascotClient />` | **FROZEN, DO NOT MODIFY** |
| `src/app/mascot/MascotClient.tsx` | Complete waitlist page client container | **FROZEN, DO NOT MODIFY** |
| `src/config/site.ts` | Brand constants, copy, testimonials, pricing, FAQ | **FROZEN, DO NOT MODIFY** |
| `src/components/PageViewLogger.tsx` | Page view analytics logger | **FROZEN, DO NOT MODIFY** |
| `src/components/Navbar.tsx` | Header navbar with links and waitlist badge | **FROZEN, DO NOT MODIFY** |
| `src/components/VidAiPromptBox.tsx` | Interactive prompt box & signup form | **FROZEN, DO NOT MODIFY** |
| `src/components/VidAiHeroVideoMockup.tsx` | Floating mockups and video preview player | **FROZEN, DO NOT MODIFY** |
| `src/components/TestimonialMarquee.tsx` | Infinite testimonial ticker | **FROZEN, DO NOT MODIFY** |
| `src/components/MultilingualSection.tsx` | 14+ Indian language audio & lip-sync interactive cards | **FROZEN, DO NOT MODIFY** |
| `src/components/SocialAutomationSection.tsx` | 1-click social channels publishing showcase | **FROZEN, DO NOT MODIFY** |
| `src/components/EnterpriseFooter.tsx` | Live site footer with trust badges and legal links | **FROZEN, DO NOT MODIFY** |
| `src/components/LiveLeadToast.tsx` | Real-time social proof waitlist toast | **FROZEN, DO NOT MODIFY** |
| `src/components/LaunchCountdown.tsx` | Countdown clock to world premiere | **FROZEN, DO NOT MODIFY** |
| `src/components/FounderPassSection.tsx` | VIP Founder Pass generator and 50% discount copy | **FROZEN, DO NOT MODIFY** |
| `src/components/ShareButtons.tsx` | WhatsApp, X, and link copy buttons | **FROZEN, DO NOT MODIFY** |
| `src/app/api/waitlist/route.ts` | Backend handler for waitlist submissions & emails | **FROZEN, DO NOT MODIFY** |
| `src/lib/firestore.ts` | Firestore client & waitlist logging helpers | **FROZEN, DO NOT MODIFY** |
| `src/lib/security.ts` | Rate-limiting, sanitization, validation | **FROZEN, DO NOT MODIFY** |
| `src/lib/email.ts` | Transactional welcome email dispatch | **FROZEN, DO NOT MODIFY** |

---

## 3. Shared Dependencies & Global Files (FROZEN BY DEFAULT)

These files are loaded by the waitlist page or govern its build environment. They must remain untouched:

| File Path | Reason Frozen | Status |
|---|---|---|
| `src/app/layout.tsx` | Root layout loaded by every route. Must not import new fonts, scripts, or token CSS | **FROZEN BY DEFAULT** |
| `src/app/globals.css` | Global Tailwind v4 stylesheet. Do not add rules on `:root`, `html`, `body`, `*`, or unnamespaced selectors | **FROZEN BY DEFAULT** |
| `next.config.ts` | Contains security headers, CSP, and Turbopack rules. Headers and CSP must not be altered for waitlist | **FROZEN BY DEFAULT** |
| `src/context/AuthContext.tsx` | Auth provider mounted in root layout | **FROZEN BY DEFAULT** |
| `src/components/FirebaseAnalytics.tsx` | Analytics mounted in root layout | **FROZEN BY DEFAULT** |
| `src/components/legal/LegalConsentModal.tsx` | Global legal modal mounted in root layout | **FROZEN BY DEFAULT** |
| `src/lib/security/csp.ts` | CSP builder producing baseline security headers | **FROZEN BY DEFAULT** |
| `public/*` | Existing icons, logos, and mock images | **FROZEN BY DEFAULT** |

---

## 4. The Forbidden Rules Checklist

1. **Root Scope Integrity**:
   - Never define CSS variables on `:root`, `html`, or `body`.
   - Never add CSS rules on `html`, `body`, `*`, or any element selectors outside `[data-sf-theme]`.
   - Never add a `dark` class or data attribute to `html` or `body`.
   - Never add global `@media (prefers-color-scheme)` queries outside `[data-sf-theme]`.

2. **Tailwind & CSS Tokens Isolation**:
   - Never modify existing Tailwind theme values or spacing/color keys.
   - All new design tokens must use the `--sf-` namespace and reside under `[data-sf-theme]`.
   - New token classes must be namespaced (e.g. `sf-*`).

3. **Asset & Font Isolation**:
   - Do not load new fonts (Fredoka/Nunito) or `sf-tokens.css` from `src/app/layout.tsx` or `globals.css`.
   - New fonts and token CSS must be loaded strictly inside the nested layout of `/newhomepage` (`src/app/newhomepage/layout.tsx`).

4. **Component Decoupling**:
   - Never modify any frozen waitlist component to satisfy a requirement for `/newhomepage`.
   - If `/newhomepage` needs a component with similar behavior, duplicate and adapt it within `src/components/sf/` or `src/app/newhomepage/`.

5. **Automated Enforcement**:
   - Verified continuously in CI via `scripts/check-waitlist-frozen.ts`.
   - Pixel-perfect visual regression verified via Playwright against 8 baseline screenshots (0px tolerance).
