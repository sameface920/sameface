import type { Metadata } from "next";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import {
  getAllLegalDocuments,
  SLUG_TO_SECTION_ID,
} from "@/lib/legal/content";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://sameface.in";

export const metadata: Metadata = {
  title: "Legal Center — Sameface",
  description:
    "Complete legal documentation for Sameface: Terms of Service, Privacy Policy, Cookie Notice, Acceptable Use Policy, and Refund Policy.",
  alternates: {
    canonical: `${BASE_URL}/legal`,
  },
  openGraph: {
    title: "Legal Center — Sameface",
    description:
      "All Sameface legal agreements, policies, and terms in one unified place.",
    url: `${BASE_URL}/legal`,
    siteName: "Sameface",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function LegalIndexPage() {
  const documents = getAllLegalDocuments();

  return (
    <LegalPageLayout documents={documents} isStackedPage={true}>
      <div className="space-y-4">
        {documents.map((doc) => {
          const sectionId = SLUG_TO_SECTION_ID[doc.slug];
          return (
            <LegalDocumentView
              key={doc.slug}
              doc={doc}
              sectionId={sectionId}
              isStacked={true}
            />
          );
        })}
      </div>
    </LegalPageLayout>
  );
}
