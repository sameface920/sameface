import fs from "fs";
import path from "path";
import crypto from "crypto";
import { legalConfig } from "@/config/legal";
import {
  type LegalDocSlug,
  type LegalHeading,
  type LegalDocFrontmatter,
  type LegalDocument,
  SLUG_TO_SECTION_ID,
  LEGAL_DOC_ORDER,
} from "./types";

export * from "./types";

const CONFIG_REPLACEMENTS: Record<string, string> = {
  "{{COMPANY_LEGAL_NAME}}": legalConfig.companyLegalName,
  "{{COMPANY_FORM}}": legalConfig.companyForm,
  "{{REGISTERED_ADDRESS}}": legalConfig.registeredAddress,
  "{{GOVERNING_LAW}}": legalConfig.governingLaw,
  "{{DISPUTE_VENUE}}": legalConfig.disputeVenue,
  "{{MINIMUM_AGE}}": String(legalConfig.minimumAge),
  "{{SUPPORT_EMAIL}}": legalConfig.supportEmail,
  "{{PRIVACY_EMAIL}}": legalConfig.privacyEmail,
  "{{LEGAL_EMAIL}}": legalConfig.legalEmail,
  "{{GRIEVANCE_OFFICER_NAME}}": legalConfig.grievanceOfficerName,
  "{{GRIEVANCE_EMAIL}}": legalConfig.grievanceEmail,
  "{{LEGAL_EFFECTIVE_DATE}}": legalConfig.effectiveDate,
};

function resolveLegalPath(slug: LegalDocSlug): string {
  // Check content/legal first, then apps/web/content/legal
  const p1 = path.join(process.cwd(), "content", "legal", `${slug}.mdx`);
  if (fs.existsSync(p1)) return p1;
  const p2 = path.join(process.cwd(), "apps", "web", "content", "legal", `${slug}.mdx`);
  if (fs.existsSync(p2)) return p2;
  throw new Error(`Legal document not found for slug: ${slug}`);
}

function parseFrontmatter(raw: string): { frontmatter: LegalDocFrontmatter; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return {
      frontmatter: {
        title: "Sameface Legal Document",
        version: "1.0.0",
        effectiveDate: "2026-10-26",
        lastUpdated: "2026-10-26",
        summary: "",
      },
      body: raw,
    };
  }

  const yamlBlock = match[1];
  const body = match[2];

  const fm: Partial<LegalDocFrontmatter> = {};
  yamlBlock.split(/\r?\n/).forEach((line) => {
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*"(.*?)"$/) || line.match(/^([a-zA-Z0-9_-]+):\s*(.*?)$/);
    if (kv) {
      const key = kv[1] as keyof LegalDocFrontmatter;
      fm[key] = kv[2].replace(/^["']|["']$/g, "").trim();
    }
  });

  return {
    frontmatter: {
      title: fm.title || "Legal Document",
      version: fm.version || "1.0.0",
      effectiveDate: fm.effectiveDate || "2026-10-26",
      lastUpdated: fm.lastUpdated || "2026-10-26",
      summary: fm.summary || "",
    },
    body,
  };
}

function extractInShortBullets(body: string): { inShort: string[]; cleanBody: string } {
  const inShortMatch = body.match(/## In short\r?\n\r?\n([\s\S]*?)(?=\r?\n---\r?\n|\r?\n## )/);
  if (!inShortMatch) {
    return { inShort: [], cleanBody: body };
  }

  const bulletLines = inShortMatch[1]
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("- ") || l.startsWith("* "))
    .map((l) => l.replace(/^[-*]\s+/, ""));

  // Remove the "## In short" section from main body so it's rendered in the distinct callout
  const cleanBody = body.replace(inShortMatch[0], "").replace(/^\s*---\s*\r?\n/, "");

  return { inShort: bulletLines, cleanBody };
}

function extractHeadings(markdown: string): LegalHeading[] {
  const headings: LegalHeading[] = [];
  const lines = markdown.split(/\r?\n/);

  lines.forEach((line) => {
    const match = line.match(/^(#{2,4})\s+(.+)$/);
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();
      const id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/^-+|-+$/g, "");

      headings.push({ id, text, level });
    }
  });

  return headings;
}

export function interpolateConfig(text: string): string {
  let result = text;
  for (const [placeholder, value] of Object.entries(CONFIG_REPLACEMENTS)) {
    result = result.split(placeholder).join(value);
  }
  return result;
}

export function computeSha256(content: string): string {
  return crypto.createHash("sha256").update(content.trim()).digest("hex");
}

export function getLegalDocument(slug: LegalDocSlug): LegalDocument {
  const filePath = resolveLegalPath(slug);
  const rawFile = fs.readFileSync(filePath, "utf-8");

  const { frontmatter, body } = parseFrontmatter(rawFile);
  const { inShort, cleanBody } = extractInShortBullets(body);
  const interpolatedContent = interpolateConfig(cleanBody);
  const headings = extractHeadings(cleanBody);
  const textHash = computeSha256(rawFile);

  return {
    slug,
    frontmatter,
    inShort: inShort.map((b) => interpolateConfig(b)),
    rawContent: rawFile,
    interpolatedContent,
    headings,
    textHash,
  };
}

export function getAllLegalDocuments(): LegalDocument[] {
  return LEGAL_DOC_ORDER.map((slug) => getLegalDocument(slug));
}
