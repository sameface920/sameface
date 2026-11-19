import type { Metadata } from "next";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { getLegalDocument, getAllLegalDocuments } from "@/lib/legal/content";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://sameface.in";

export const metadata: Metadata = {
  title: "Terms of Service — Sameface",
  description:
    "Terms of Service for Sameface. Learn about your commercial cartoon IP rights, Character Lock non-reuse, credit policies, and platform rules.",
  alternates: {
    canonical: `${BASE_URL}/terms`,
  },
  openGraph: {
    title: "Terms of Service — Sameface",
    description:
      "Commercial IP rights, Character Lock, credits, and subscription terms for Sameface.",
    url: `${BASE_URL}/terms`,
    siteName: "Sameface",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsPage() {
  const doc = getLegalDocument("terms");
  const allDocs = getAllLegalDocuments();

  return (
    <LegalPageLayout documents={allDocs} activeSlug="terms">
      <LegalDocumentView doc={doc} />
    </LegalPageLayout>
  );
}
