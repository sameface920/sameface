# Sameface Legal Documentation & Consent System

This directory documents the legal content system for Sameface (`sameface.in`), including document editing procedures, semantic version bumping, user consent tracking in Firestore, internationalization strategy, SEO canonical architecture, and the pre-launch checklist.

---

## 1. Directory Structure

```
apps/web/ (or waitlist-validator root)
├── content/legal/                    # Source MDX legal documents
│   ├── terms.mdx                     # Terms of Service
│   ├── privacy.mdx                   # Privacy Policy
│   ├── acceptable-use.mdx            # Acceptable Use Policy
│   ├── refund-policy.mdx             # Refund Policy
│   └── cookies.mdx                   # Cookie Notice
├── src/
│   ├── config/legal.ts               # Legal parameters and document versions
│   ├── lib/legal/
│   │   ├── content.ts                # MDX parser, interpolation, and text hasher
│   │   ├── version-check.ts          # Semantic version diff comparator
│   │   └── client-consent.ts         # Client consent recording helpers
│   ├── components/legal/
│   │   ├── DraftBanner.tsx           # Visible draft banner in non-production
│   │   ├── InShortBox.tsx            # Plain-language summary box
│   │   ├── LegalMarkdownRenderer.tsx # Semantic typography, tables, heading anchors
│   │   ├── LegalDocumentView.tsx     # Single document renderer
│   │   ├── LegalNavSidebar.tsx       # Scroll-spy sticky sidebar / mobile nav
│   │   ├── LegalPageLayout.tsx       # Accessible layout with WCAG & print CSS
│   │   ├── LegalConsentModal.tsx     # First login & major version bump modal
│   │   └── CheckoutLegalNotice.tsx   # Pre-checkout disclosure & EU waiver
│   └── app/
│       ├── terms/page.tsx            # /terms
│       ├── privacy/page.tsx          # /privacy
│       ├── acceptable-use/page.tsx   # /acceptable-use
│       ├── refund-policy/page.tsx    # /refund-policy
│       ├── cookies/page.tsx          # /cookies
│       ├── legal/page.tsx            # Consolidated stacked page (/legal#refunds)
│       └── api/legal/consent/        # Server-side consent recording endpoint
├── scripts/
│   └── check-legal-placeholders.ts   # CI audit script for {{...}} & [CONFIRM]
├── docs/legal/
│   ├── README.md                     # This documentation
│   ├── open-items.md                 # Unresolved placeholders audit
│   └── changes.md                    # Changelog
└── firestore.rules                   # Security rules (client write: false for consents)
```

---

## 2. How to Edit a Legal Document

1. Open the target document in `content/legal/<doc-slug>.mdx` (e.g. `terms.mdx` or `privacy.mdx`).
2. Make text edits in plain English (aiming for roughly Grade 9 reading level, short sentences, and avoiding legalese).
3. Keep the frontmatter block at the top intact:
   ```yaml
   ---
   title: "Terms of Service"
   version: "1.0.0"
   effectiveDate: "2026-10-26"
   lastUpdated: "2026-10-26"
   summary: "Short one-sentence summary."
   ---
   ```
4. Ensure the `## In short` section contains 5 to 7 plain-language bullets matching the clauses below.
5. Do not hardcode company entities or contact emails; use the configuration tokens:
   - `{{COMPANY_LEGAL_NAME}}`
   - `{{COMPANY_FORM}}`
   - `{{REGISTERED_ADDRESS}}`
   - `{{SUPPORT_EMAIL}}`
   - `{{PRIVACY_EMAIL}}`
   - `{{LEGAL_EMAIL}}`
   - `{{GRIEVANCE_EMAIL}}`
6. Run `npm run check:legal` to verify that all markers and placeholders are tracked.

---

## 3. How to Bump a Version and Re-Acceptance Rules

Document versions follow Semantic Versioning (`MAJOR.MINOR.PATCH`).

### When to use which bump:
- **Major bump (e.g. 1.0.0 → 2.0.0)**:
  - Used for material changes impacting user rights, IP ownership, liability terms, pricing models, or new data processing purposes.
  - **Re-acceptance behavior**: On the user's next login, a **blocking modal** (`LegalConsentModal.tsx`) prevents access to `/app` or `/dashboard` until the user checks the agreement box and clicks "Accept Updated Terms".
  - A server-side consent record is created with the new version and SHA-256 text hash.
- **Minor bump (e.g. 1.0.0 → 1.1.0)**:
  - Used for administrative updates, subprocessor additions, or feature clarifications that do not reduce user rights.
  - **Behavior**: Displays a **dismissible notice** in the corner informing the user of the update with a link to review.
- **Patch bump (e.g. 1.0.0 → 1.0.1)**:
  - Used for typo corrections, grammatical cleanups, or formatting adjustments.
  - **Behavior**: No user notification required.

### Steps to execute a bump:
1. Update `lastUpdated` and `version` in `src/config/legal.ts`:
   ```ts
   documentVersions: {
     terms: { version: "2.0.0", lastUpdated: "2026-11-01", effectiveDate: "2026-11-01" },
     ...
   }
   ```
2. Update the frontmatter and Document Version History table in the corresponding `.mdx` file.
3. Add a dated release entry in `docs/legal/changes.md`.

---

## 4. How to Add a Subprocessor

When onboarding a new cloud provider, AI model vendor, or analytics service:

1. Update the **Processors and Subprocessors Table** in `content/legal/privacy.mdx`:
   - Provider Name
   - Purpose of Processing
   - Categories of Data Handled
   - Hosting Location / Jurisdiction
2. Verify cross-border transfer mechanisms (Standard Contractual Clauses or DPA).
3. If adding an analytics provider, ensure tracking cookies remain gated behind the user's explicit consent in the Cookie Settings modal.
4. Increment the minor version of Privacy Policy (e.g. `1.0.0` → `1.1.0`) and document in `docs/legal/changes.md`.

---

## 5. How Consent Recording Works in Firestore

Consent records are created server-side via `/api/legal/consent` using the Firebase Admin SDK:

- **Path**: `users/{uid}/consents/{autoId}`
- **Schema**:
  ```ts
  {
    id: string;
    type: "terms" | "privacy" | "marketing" | "eu_withdrawal_waiver";
    version: string;
    acceptedAt: Timestamp; // Server timestamp
    source: "signup" | "google_first_login" | "checkout" | "reaccept" | "settings";
    textHash: string;      // SHA-256 hash of document text
    withdrawn: boolean;
  }
  ```
- **User Document Summary**:
  `users/{uid}.legal = { termsVersion, privacyVersion, acceptedAt }`
- **Security**:
  Client apps can **read** their own consent records, but cannot write or edit them (`firestore.rules` specifies `allow write: if false`).
- **Privacy Guarantee**:
  Neither IP addresses nor full user agents are stored in the consent audit record.

---

## 6. SEO & Canonical URL Architecture

To eliminate search engine duplicate-content penalties between the individual routes (`/terms`, `/privacy`, `/acceptable-use`, `/refund-policy`, `/cookies`) and the consolidated stacked page (`/legal`):

1. **Standalone Pages (`/terms`, etc.)**:
   - Have canonical URLs pointing to themselves: `https://sameface.in/<slug>`.
   - Optimized for direct search queries (e.g. "Sameface terms of service").
2. **Consolidated Page (`/legal`)**:
   - Points its canonical URL to `https://sameface.in/legal`.
   - Stacks all five documents with section anchors (`#terms`, `#privacy`, `#cookies`, `#acceptable-use`, `#refunds`).
   - Deep links like `/legal#refunds` scroll directly to the relevant document.

---

## 7. Internationalization (next-intl) Strategy

- **Current State**: Legal text remains in English for launch, as verified by legal counsel.
- **UI Chrome**: Navigation labels, button text ("I Agree", "Back to top", "In Short"), and cookie settings use clean, translatable label structures.
- **Adding Future Translations**:
  When regional translations (e.g., Hindi, Tamil, German) are completed and certified by legal counsel in those jurisdictions:
  1. Add locale subfolders: `content/legal/[locale]/terms.mdx`.
  2. Map localized routes via Next.js App Router route handlers.
  3. Re-calculate independent SHA-256 hashes for each localized language document.

---

## 8. Pre-Launch Legal Checklist

Before launching commercially to the public and setting `APP_ENV=production`:

- [ ] **Lawyer Review**: Qualified legal counsel has reviewed all 5 documents.
- [ ] **Resolve Open Items**: All items listed in `docs/legal/open-items.md` resolved.
- [ ] **Config Overrides**: Set environment variables in Vercel / production:
  - `NEXT_PUBLIC_COMPANY_LEGAL_NAME`
  - `NEXT_PUBLIC_COMPANY_FORM`
  - `NEXT_PUBLIC_REGISTERED_ADDRESS`
  - `NEXT_PUBLIC_GOVERNING_LAW`
  - `NEXT_PUBLIC_DISPUTE_VENUE`
  - `NEXT_PUBLIC_GRIEVANCE_OFFICER_NAME`
  - `NEXT_PUBLIC_GRIEVANCE_EMAIL`
- [ ] **Check Script Passes**: Run `npm run check:legal`. In production builds, this script automatically fails if any `{{...}}` or `[CONFIRM]` markers remain.
- [ ] **Links Verified**: Footers, signup checkboxes, checkout waiver, and email footers verified.
- [ ] **Support Inboxes Active**: `legal@sameface.in`, `privacy@sameface.in`, and `grievance@sameface.in` configured and monitored.
