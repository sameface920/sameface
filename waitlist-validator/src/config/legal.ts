/**
 * Legal Configuration for Sameface (sameface.in)
 *
 * All values read from environment variables where sensible,
 * with obvious placeholder defaults like "{{COMPANY_LEGAL_NAME}}".
 *
 * IMPORTANT: This is a FIRST DRAFT for legal review before launch.
 * In non-production environments, a visible draft banner is shown.
 */

export interface DocumentVersionInfo {
  version: string;
  lastUpdated: string;
  effectiveDate: string;
}

export interface LegalConfig {
  companyLegalName: string;
  companyForm: string;
  registeredAddress: string;
  governingLaw: string;
  disputeVenue: string;
  minimumAge: number | string;
  supportEmail: string;
  privacyEmail: string;
  legalEmail: string;
  grievanceOfficerName: string;
  grievanceEmail: string;
  effectiveDate: string;
  documentVersions: {
    terms: DocumentVersionInfo;
    privacy: DocumentVersionInfo;
    acceptableUse: DocumentVersionInfo;
    refund: DocumentVersionInfo;
    cookies: DocumentVersionInfo;
  };
}

export const legalConfig: LegalConfig = {
  companyLegalName:
    process.env.NEXT_PUBLIC_COMPANY_LEGAL_NAME || "{{COMPANY_LEGAL_NAME}}",
  companyForm:
    process.env.NEXT_PUBLIC_COMPANY_FORM || "{{COMPANY_FORM}}", // e.g. Private Limited / Delaware C-Corp
  registeredAddress:
    process.env.NEXT_PUBLIC_REGISTERED_ADDRESS || "{{REGISTERED_ADDRESS}}",
  governingLaw:
    process.env.NEXT_PUBLIC_GOVERNING_LAW || "{{GOVERNING_LAW}}", // e.g. Laws of India / State of Delaware
  disputeVenue:
    process.env.NEXT_PUBLIC_DISPUTE_VENUE || "{{DISPUTE_VENUE}}", // e.g. Courts of Bengaluru, Karnataka / Wilmington, DE
  minimumAge: process.env.NEXT_PUBLIC_LEGAL_MIN_AGE
    ? parseInt(process.env.NEXT_PUBLIC_LEGAL_MIN_AGE, 10)
    : "{{MINIMUM_AGE}}", // e.g. 13 or 18
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@sameface.in",
  privacyEmail:
    process.env.NEXT_PUBLIC_PRIVACY_EMAIL || "privacy@sameface.in",
  legalEmail:
    process.env.NEXT_PUBLIC_LEGAL_EMAIL || "legal@sameface.in",
  grievanceOfficerName:
    process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER_NAME ||
    "{{GRIEVANCE_OFFICER_NAME}}",
  grievanceEmail:
    process.env.NEXT_PUBLIC_GRIEVANCE_EMAIL ||
    "grievance@sameface.in",
  effectiveDate:
    process.env.NEXT_PUBLIC_LEGAL_EFFECTIVE_DATE || "October 26, 2026",

  documentVersions: {
    terms: {
      version: "1.0.0",
      lastUpdated: "2026-10-26",
      effectiveDate: "2026-10-26",
    },
    privacy: {
      version: "1.0.0",
      lastUpdated: "2026-10-26",
      effectiveDate: "2026-10-26",
    },
    acceptableUse: {
      version: "1.0.0",
      lastUpdated: "2026-10-26",
      effectiveDate: "2026-10-26",
    },
    refund: {
      version: "1.0.0",
      lastUpdated: "2026-10-26",
      effectiveDate: "2026-10-26",
    },
    cookies: {
      version: "1.0.0",
      lastUpdated: "2026-10-26",
      effectiveDate: "2026-10-26",
    },
  },
};

// Direct named exports required by specification
export const companyLegalName = legalConfig.companyLegalName;
export const companyForm = legalConfig.companyForm;
export const registeredAddress = legalConfig.registeredAddress;
export const governingLaw = legalConfig.governingLaw;
export const disputeVenue = legalConfig.disputeVenue;
export const minimumAge = legalConfig.minimumAge;
export const supportEmail = legalConfig.supportEmail;
export const privacyEmail = legalConfig.privacyEmail;
export const legalEmail = legalConfig.legalEmail;
export const grievanceOfficerName = legalConfig.grievanceOfficerName;
export const grievanceEmail = legalConfig.grievanceEmail;
export const effectiveDate = legalConfig.effectiveDate;
export const documentVersions = legalConfig.documentVersions;

export default legalConfig;
