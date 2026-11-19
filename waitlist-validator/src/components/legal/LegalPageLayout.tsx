import React from "react";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import DraftBanner from "./DraftBanner";
import LegalNavSidebar from "./LegalNavSidebar";
import type { LegalDocument } from "@/lib/legal/types";

interface LegalPageLayoutProps {
  children: React.ReactNode;
  documents: LegalDocument[];
  activeSlug?: string;
  isStackedPage?: boolean;
}

export default function LegalPageLayout({
  children,
  documents,
  activeSlug,
  isStackedPage = false,
}: LegalPageLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FFFDF8] dark:bg-[#0E0C1C] text-[#1F1B3A] dark:text-zinc-100 transition-colors flex flex-col">
      {/* Skip to Content Link for WCAG Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-[#6C4DFF] text-white font-heading font-bold text-xs rounded-xl shadow-lg ring-2 ring-white"
      >
        Skip to main content
      </a>

      {/* Non-production draft banner */}
      <DraftBanner />

      {/* Main Site Header (hidden in print) */}
      <div className="print:hidden">
        <SiteHeader />
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Navigation Sidebar */}
          <LegalNavSidebar
            documents={documents}
            activeSectionId={activeSlug}
            isStackedPage={isStackedPage}
          />

          {/* Main Content Area */}
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 min-w-0 max-w-[75ch] outline-none"
          >
            {children}
          </main>
        </div>
      </div>

      {/* Site Footer (hidden in print) */}
      <div className="print:hidden">
        <SiteFooter />
      </div>

      {/* Print Stylesheet Overrides */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background: #ffffff !important;
            color: #000000 !important;
            font-size: 11pt !important;
          }
          nav, header, footer, aside, .print\\:hidden {
            display: none !important;
          }
          main, #main-content, article {
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
            border: none !important;
          }
          a {
            text-decoration: underline !important;
            color: #000000 !important;
          }
          a[href^="http"]::after {
            content: " (" attr(href) ")";
            font-size: 80%;
          }
          h1, h2, h3 {
            page-break-after: avoid;
            color: #000000 !important;
          }
          table {
            border-collapse: collapse !important;
            width: 100% !important;
          }
          th, td {
            border: 1px solid #333333 !important;
            padding: 4pt 6pt !important;
          }
        }
      `}} />
    </div>
  );
}
