import React from "react";
import InShortBox from "./InShortBox";
import LegalMarkdownRenderer from "./LegalMarkdownRenderer";
import type { LegalDocument } from "@/lib/legal/types";

interface LegalDocumentViewProps {
  doc: LegalDocument;
  sectionId?: string;
  isStacked?: boolean;
}

export default function LegalDocumentView({
  doc,
  sectionId,
  isStacked = false,
}: LegalDocumentViewProps) {
  const containerId = sectionId || doc.slug;

  return (
    <article
      id={containerId}
      className={`scroll-mt-24 ${
        isStacked
          ? "pt-12 pb-16 border-b border-zinc-200/80 dark:border-white/10 last:border-b-0"
          : "py-6"
      }`}
      aria-labelledby={`${containerId}-title`}
    >
      {/* Document Header */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-[#6C4DFF]/15 text-[#6C4DFF] dark:text-[#a78bff]">
            v{doc.frontmatter.version}
          </span>
          <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
            Last updated: {doc.frontmatter.lastUpdated}
          </span>
          <span className="text-zinc-400 dark:text-zinc-600">•</span>
          <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
            Effective: {doc.frontmatter.effectiveDate}
          </span>
        </div>

        <h1
          id={`${containerId}-title`}
          className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading text-[#1F1B3A] dark:text-white tracking-tight"
        >
          {doc.frontmatter.title}
        </h1>

        {doc.frontmatter.summary && (
          <p className="mt-3 text-sm sm:text-base font-body text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
            {doc.frontmatter.summary}
          </p>
        )}
      </header>

      {/* In short box */}
      <InShortBox bullets={doc.inShort} />

      {/* Document Body */}
      <div className="legal-body max-w-[72ch]">
        <LegalMarkdownRenderer content={doc.interpolatedContent} />
      </div>
    </article>
  );
}
