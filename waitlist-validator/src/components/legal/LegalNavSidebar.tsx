"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SLUG_TO_SECTION_ID, type LegalDocument } from "@/lib/legal/types";

interface LegalNavSidebarProps {
  documents: LegalDocument[];
  activeSectionId?: string;
  isStackedPage?: boolean;
}

export default function LegalNavSidebar({
  documents,
  activeSectionId: initialActiveId,
  isStackedPage = false,
}: LegalNavSidebarProps) {
  const [activeId, setActiveId] = useState<string>(
    initialActiveId || (documents[0] ? SLUG_TO_SECTION_ID[documents[0].slug] : "")
  );

  useEffect(() => {
    if (!isStackedPage) return;

    const sectionIds = documents.map((d) => SLUG_TO_SECTION_ID[d.slug]);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-20% 0px -70% 0px",
        threshold: 0,
      }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [documents, isStackedPage]);

  // Handle deep link hash changes on client
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hashId = window.location.hash.replace("#", "");
      if (hashId) {
        setActiveId(hashId);
        const el = document.getElementById(hashId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  }, []);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <aside
      aria-label="Legal Documents Navigation"
      className="print:hidden w-full lg:w-72 shrink-0 mb-8 lg:mb-0"
    >
      <div className="lg:sticky lg:top-24 space-y-6">
        {/* Mobile horizontal pill navigation */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-none border-b border-zinc-200 dark:border-white/10">
          {documents.map((doc) => {
            const sectionId = SLUG_TO_SECTION_ID[doc.slug];
            const href = isStackedPage ? `#${sectionId}` : `/${doc.slug}`;
            const isActive = isStackedPage ? activeId === sectionId : doc.slug === initialActiveId;

            return (
              <a
                key={doc.slug}
                href={href}
                onClick={(e) => {
                  if (isStackedPage) {
                    e.preventDefault();
                    setActiveId(sectionId);
                    const el = document.getElementById(sectionId);
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth" });
                      window.history.pushState(null, "", `#${sectionId}`);
                    }
                  }
                }}
                className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-heading font-bold transition-all ${
                  isActive
                    ? "bg-[#6C4DFF] text-white shadow-sm"
                    : "bg-zinc-100 dark:bg-white/5 text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white"
                }`}
              >
                {doc.frontmatter.title}
              </a>
            );
          })}
        </div>

        {/* Desktop sidebar card */}
        <div className="hidden lg:block p-6 rounded-3xl bg-zinc-50 dark:bg-[#16132D] border border-zinc-200/80 dark:border-white/10 shadow-sm transition-colors">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-200 dark:border-white/10">
            <h2 className="text-xs font-black font-heading text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
              Legal Documents
            </h2>
            <span className="text-[10px] font-mono font-bold text-[#6C4DFF] dark:text-[#a78bff]">
              Sameface v1.0
            </span>
          </div>

          <nav className="space-y-1.5" aria-label="Legal document links">
            {documents.map((doc) => {
              const sectionId = SLUG_TO_SECTION_ID[doc.slug];
              const href = isStackedPage ? `#${sectionId}` : `/${doc.slug}`;
              const isActive = isStackedPage
                ? activeId === sectionId
                : doc.slug === initialActiveId;

              return (
                <div key={doc.slug} className="group">
                  <a
                    href={href}
                    onClick={(e) => {
                      if (isStackedPage) {
                        e.preventDefault();
                        setActiveId(sectionId);
                        const el = document.getElementById(sectionId);
                        if (el) {
                          el.scrollIntoView({ behavior: "smooth" });
                          window.history.pushState(null, "", `#${sectionId}`);
                        }
                      }
                    }}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm font-heading font-bold transition-all ${
                      isActive
                        ? "bg-[#6C4DFF] text-white shadow-[0_4px_12px_rgba(108,77,255,0.3)]"
                        : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/50 dark:hover:bg-white/5"
                    }`}
                  >
                    <span className="truncate">{doc.frontmatter.title}</span>
                    <span
                      className={`text-[10px] font-mono ml-2 shrink-0 ${
                        isActive ? "text-white/80" : "text-zinc-400 dark:text-zinc-500"
                      }`}
                    >
                      v{doc.frontmatter.version}
                    </span>
                  </a>

                  {/* Subheadings for active document */}
                  {isActive && doc.headings.length > 0 && (
                    <div className="mt-2 mb-3 pl-3 ml-2 border-l-2 border-[#6C4DFF]/30 space-y-1">
                      {doc.headings.slice(0, 7).map((h) => (
                        <a
                          key={h.id}
                          href={`#${h.id}`}
                          className="block text-[11px] font-body text-zinc-500 dark:text-zinc-400 hover:text-[#6C4DFF] dark:hover:text-[#a78bff] truncate py-0.5 transition-colors"
                        >
                          {h.text}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Quick Links & Back to Top */}
          <div className="pt-6 mt-6 border-t border-zinc-200 dark:border-white/10 space-y-3 text-xs font-body text-zinc-500 dark:text-zinc-400">
            {isStackedPage ? (
              <div className="flex items-center justify-between">
                <Link
                  href="/terms"
                  className="hover:text-[#6C4DFF] transition-colors underline"
                >
                  Standalone Pages
                </Link>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="flex items-center gap-1 hover:text-[#6C4DFF] dark:hover:text-white font-bold transition-colors cursor-pointer"
                >
                  <span>↑</span> Back to top
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <Link
                  href="/legal"
                  className="hover:text-[#6C4DFF] transition-colors font-bold text-[#6C4DFF] dark:text-[#a78bff] underline"
                >
                  View All in /legal →
                </Link>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="flex items-center gap-1 hover:text-[#6C4DFF] dark:hover:text-white font-bold transition-colors cursor-pointer"
                >
                  <span>↑</span> Top
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
