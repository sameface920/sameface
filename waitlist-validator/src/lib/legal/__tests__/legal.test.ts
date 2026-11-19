import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getLegalDocument,
  getAllLegalDocuments,
  computeSha256,
  LEGAL_DOC_ORDER,
  SLUG_TO_SECTION_ID,
} from "../content";
import { checkVersionDiff, parseSemver } from "../version-check";
import { legalConfig } from "@/config/legal";
import { scanLegalPlaceholders, generateOpenItemsMarkdown } from "../../../../scripts/check-legal-placeholders";

describe("Legal Content & Parser Suite", () => {
  it("loads and parses all five required legal documents", () => {
    const docs = getAllLegalDocuments();
    expect(docs).toHaveLength(5);

    const slugs = docs.map((d) => d.slug);
    expect(slugs).toEqual(LEGAL_DOC_ORDER);
    expect(slugs).toContain("terms");
    expect(slugs).toContain("privacy");
    expect(slugs).toContain("acceptable-use");
    expect(slugs).toContain("refund-policy");
    expect(slugs).toContain("cookies");
  });

  it("extracts 5 to 7 'In short' plain-language bullet points per document", () => {
    LEGAL_DOC_ORDER.forEach((slug) => {
      const doc = getLegalDocument(slug);
      expect(doc.inShort.length).toBeGreaterThanOrEqual(5);
      expect(doc.inShort.length).toBeLessThanOrEqual(7);
      doc.inShort.forEach((bullet) => {
        expect(bullet.length).toBeGreaterThan(10);
      });
    });
  });

  it("computes deterministic SHA-256 text hashes for version tracking", () => {
    const doc1 = getLegalDocument("terms");
    const doc2 = getLegalDocument("terms");
    expect(doc1.textHash).toBe(doc2.textHash);
    expect(doc1.textHash).toMatch(/^[a-f0-9]{64}$/);

    const customHash = computeSha256("test document content");
    expect(customHash).toMatch(/^[a-f0-9]{64}$/);
  });

  it("maps slugs to correct section IDs for stacked /legal page", () => {
    expect(SLUG_TO_SECTION_ID["terms"]).toBe("terms");
    expect(SLUG_TO_SECTION_ID["privacy"]).toBe("privacy");
    expect(SLUG_TO_SECTION_ID["cookies"]).toBe("cookies");
    expect(SLUG_TO_SECTION_ID["acceptable-use"]).toBe("acceptable-use");
    expect(SLUG_TO_SECTION_ID["refund-policy"]).toBe("refunds");
  });

  it("parses headings with unique anchor IDs", () => {
    const doc = getLegalDocument("terms");
    expect(doc.headings.length).toBeGreaterThan(5);
    const ids = doc.headings.map((h) => h.id);
    expect(ids).toContain("1-who-we-are-and-this-agreement");
    expect(ids).toContain("6-credits-and-plans");
  });
});

describe("Semantic Version Checking & Re-acceptance Suite", () => {
  it("parses semver versions correctly", () => {
    expect(parseSemver("1.0.0")).toEqual([1, 0, 0]);
    expect(parseSemver("v2.4.1")).toEqual([2, 4, 1]);
    expect(parseSemver("invalid")).toBeNull();
    expect(parseSemver(null)).toBeNull();
  });

  it("requires major acceptance for users with no prior consent record", () => {
    const result = checkVersionDiff(null, "1.0.0");
    expect(result.status).toBe("major");
    expect(result.storedVersion).toBeNull();

    const emptyResult = checkVersionDiff(undefined, "1.0.0");
    expect(emptyResult.status).toBe("major");
  });

  it("identifies matching or patch versions as current (no action required)", () => {
    const same = checkVersionDiff("1.0.0", "1.0.0");
    expect(same.status).toBe("current");

    const patch = checkVersionDiff("1.0.0", "1.0.1");
    expect(patch.status).toBe("current");
  });

  it("identifies minor version bumps requiring dismissible notice", () => {
    const minor1 = checkVersionDiff("1.0.0", "1.1.0");
    expect(minor1.status).toBe("minor");

    const minor2 = checkVersionDiff("1.2.3", "1.3.0");
    expect(minor2.status).toBe("minor");
  });

  it("identifies major version bumps requiring blocking re-acceptance modal", () => {
    const major1 = checkVersionDiff("1.0.0", "2.0.0");
    expect(major1.status).toBe("major");

    const major2 = checkVersionDiff("1.9.9", "2.0.0");
    expect(major2.status).toBe("major");

    const major3 = checkVersionDiff("2.4.0", "3.0.0");
    expect(major3.status).toBe("major");
  });
});

describe("Legal Placeholder & Confirmation Audit Suite", () => {
  it("scans and detects unresolved placeholders and confirm items in draft", () => {
    const items = scanLegalPlaceholders();
    expect(items.length).toBeGreaterThan(0);

    const placeholders = items.filter((i) => i.type === "placeholder");
    const confirms = items.filter((i) => i.type === "confirm");

    expect(placeholders.length).toBeGreaterThan(0);
    expect(confirms.length).toBeGreaterThan(0);

    // Verify key tokens are detected
    const tokens = items.map((i) => i.token);
    expect(tokens.some((t) => t.includes("COMPANY_LEGAL_NAME"))).toBe(true);
    expect(tokens.some((t) => t.includes("CONFIRM"))).toBe(true);
  });

  it("generates markdown audit report for founder and lawyer review", () => {
    const items = scanLegalPlaceholders();
    const md = generateOpenItemsMarkdown(items);

    expect(md).toContain("# Legal Documentation: Open Review Items");
    expect(md).toContain("Unresolved Placeholders");
    expect(md).toContain("Items Requiring Legal Counsel Confirmation");
    expect(md).toContain("Resolution Checklist for Founder & Counsel");
  });
});

describe("Legal Configuration Suite", () => {
  it("exports valid legal configuration defaults", () => {
    expect(legalConfig.supportEmail).toBe("support@sameface.in");
    expect(legalConfig.privacyEmail).toBe("privacy@sameface.in");
    expect(legalConfig.legalEmail).toBe("legal@sameface.in");
    expect(legalConfig.grievanceEmail).toBe("grievance@sameface.in");
    expect(legalConfig.documentVersions.terms.version).toBe("1.0.0");
    expect(legalConfig.documentVersions.privacy.version).toBe("1.0.0");
    expect(legalConfig.documentVersions.cookies.version).toBe("1.0.0");
    expect(legalConfig.documentVersions.acceptableUse.version).toBe("1.0.0");
    expect(legalConfig.documentVersions.refund.version).toBe("1.0.0");
  });
});
