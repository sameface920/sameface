export type LegalDocSlug =
  | "terms"
  | "privacy"
  | "acceptable-use"
  | "refund-policy"
  | "cookies";

export interface LegalHeading {
  id: string;
  text: string;
  level: number;
}

export interface LegalDocFrontmatter {
  title: string;
  version: string;
  effectiveDate: string;
  lastUpdated: string;
  summary: string;
}

export interface LegalDocument {
  slug: LegalDocSlug;
  frontmatter: LegalDocFrontmatter;
  inShort: string[];
  rawContent: string;
  interpolatedContent: string;
  headings: LegalHeading[];
  textHash: string;
}

// Map slug to canonical section ID for stacked /legal page
export const SLUG_TO_SECTION_ID: Record<LegalDocSlug, string> = {
  terms: "terms",
  privacy: "privacy",
  cookies: "cookies",
  "acceptable-use": "acceptable-use",
  "refund-policy": "refunds",
};

export const LEGAL_DOC_ORDER: LegalDocSlug[] = [
  "terms",
  "privacy",
  "cookies",
  "acceptable-use",
  "refund-policy",
];
