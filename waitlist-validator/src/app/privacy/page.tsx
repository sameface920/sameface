import type { Metadata } from "next";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { getLegalDocument, getAllLegalDocuments } from "@/lib/legal/content";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://sameface.in";

export const metadata: Metadata = {
  title: "Privacy Policy — Sameface",
  description:
    "How Sameface collects, processes, and protects your personal data and creative assets. Subprocessor transparency, retention schedules, and creator rights.",
  alternates: {
    canonical: `${BASE_URL}/privacy`,
  },
  openGraph: {
    title: "Privacy Policy — Sameface",
    description:
      "Personal data protection, subprocessor transparency, retention schedules, and data rights for Sameface creators.",
    url: `${BASE_URL}/privacy`,
    siteName: "Sameface",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPage() {
  const doc = getLegalDocument("privacy");
  const allDocs = getAllLegalDocuments();

  return (
    <LegalPageLayout documents={allDocs} activeSlug="privacy">
      <LegalDocumentView doc={doc} />
    </LegalPageLayout>
  );
}
