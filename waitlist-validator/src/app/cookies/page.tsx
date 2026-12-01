import type { Metadata } from "next";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { getLegalDocument, getAllLegalDocuments } from "@/lib/legal/content";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://sameface.in";

export const metadata: Metadata = {
  title: "Cookie Notice — Sameface",
  description:
    "Information about cookies, local storage items, strictly necessary security cookies, and preference settings used on Sameface.",
  alternates: {
    canonical: `${BASE_URL}/cookies`,
  },
  openGraph: {
    title: "Cookie Notice — Sameface",
    description:
      "Cookie policy, local storage usage table, and consent management for Sameface.",
    url: `${BASE_URL}/cookies`,
    siteName: "Sameface",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function CookiesPage() {
  const doc = getLegalDocument("cookies");
  const allDocs = getAllLegalDocuments();

  return (
    <LegalPageLayout documents={allDocs} activeSlug="cookies">
      <LegalDocumentView doc={doc} />
    </LegalPageLayout>
  );
}
