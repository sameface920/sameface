import type { Metadata } from "next";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { getLegalDocument, getAllLegalDocuments } from "@/lib/legal/content";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://sameface.in";

export const metadata: Metadata = {
  title: "Refund Policy — Sameface",
  description:
    "Automatic credit refunds for failed renders, subscription cancellation rules, statutory consumer withdrawal rights, and billing support.",
  alternates: {
    canonical: `${BASE_URL}/refund-policy`,
  },
  openGraph: {
    title: "Refund Policy — Sameface",
    description:
      "Failed render credit refunds, subscription cancellation policies, and consumer rights on Sameface.",
    url: `${BASE_URL}/refund-policy`,
    siteName: "Sameface",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RefundPolicyPage() {
  const doc = getLegalDocument("refund-policy");
  const allDocs = getAllLegalDocuments();

  return (
    <LegalPageLayout documents={allDocs} activeSlug="refund-policy">
      <LegalDocumentView doc={doc} />
    </LegalPageLayout>
  );
}
