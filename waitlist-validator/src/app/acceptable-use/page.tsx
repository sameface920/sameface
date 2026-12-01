import type { Metadata } from "next";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { getLegalDocument, getAllLegalDocuments } from "@/lib/legal/content";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://sameface.in";

export const metadata: Metadata = {
  title: "Acceptable Use Policy — Sameface",
  description:
    "Permitted and prohibited conduct on Sameface. Zero-tolerance policy on CSAM, rules against deepfakes, copyright rules, and enforcement procedures.",
  alternates: {
    canonical: `${BASE_URL}/acceptable-use`,
  },
  openGraph: {
    title: "Acceptable Use Policy — Sameface",
    description:
      "Community guidelines, prohibited conduct examples, deepfake prevention, and safety standards on Sameface.",
    url: `${BASE_URL}/acceptable-use`,
    siteName: "Sameface",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function AcceptableUsePage() {
  const doc = getLegalDocument("acceptable-use");
  const allDocs = getAllLegalDocuments();

  return (
    <LegalPageLayout documents={allDocs} activeSlug="acceptable-use">
      <LegalDocumentView doc={doc} />
    </LegalPageLayout>
  );
}
