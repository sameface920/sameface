"use client";

import { useState } from "react";
import { FAQ_ITEMS, SAMEFACE_BRAND } from "@/config/sameface";

interface FaqAccordionProps {
  items?: typeof FAQ_ITEMS;
}

export default function FaqAccordion({ items = FAQ_ITEMS }: FaqAccordionProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-28 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto relative">

      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full bg-[#6C4DFF] opacity-[0.06] blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 font-heading font-bold text-xs text-[#a78bff] mb-5">
            ❓ Got Questions?
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
            Frequently Asked{" "}
            <span className="gradient-text-violet">Questions</span>
          </h2>
          <p className="text-base sm:text-lg text-white/50 font-body leading-relaxed">
            Everything you need to know about Character Lock™, credits, languages, and commercial rights.
          </p>
        </div>

        {/* Accordion */}
        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border overflow-hidden transition-all duration-300 ${
                  isOpen
                    ? "border-[#6C4DFF]/40 bg-[#6C4DFF]/8 shadow-[0_0_30px_rgba(108,77,255,0.12)]"
                    : "border-white/8 bg-[#0a0718] hover:border-white/15"
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-heading font-bold text-base sm:text-lg text-white leading-snug">
                    {item.q}
                  </span>
                  <div
                    className="w-8 h-8 rounded-full border flex items-center justify-center font-heading font-black text-base flex-shrink-0 transition-all duration-200"
                    style={{
                      borderColor: isOpen ? "rgba(108,77,255,0.5)" : "rgba(255,255,255,0.15)",
                      background: isOpen ? "rgba(108,77,255,0.2)" : "rgba(255,255,255,0.05)",
                      color: isOpen ? "#a78bff" : "rgba(255,255,255,0.5)",
                      transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                    }}
                  >
                    +
                  </div>
                </button>

                <div
                  className="overflow-hidden transition-all duration-300"
                  style={{ maxHeight: isOpen ? "500px" : "0px" }}
                >
                  <div className="px-6 pb-5 pt-1 text-sm sm:text-base font-body text-white/55 leading-relaxed border-t border-white/6">
                    {item.a}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact line */}
        <div className="mt-12 text-center text-sm font-body text-white/35">
          Still have questions? Reach out directly at{" "}
          <a
            href={`mailto:${SAMEFACE_BRAND.contactEmail}`}
            className="font-bold text-[#a78bff] hover:text-[#6C4DFF] underline transition-colors"
          >
            {SAMEFACE_BRAND.contactEmail}
          </a>
        </div>
      </div>
    </section>
  );
}
