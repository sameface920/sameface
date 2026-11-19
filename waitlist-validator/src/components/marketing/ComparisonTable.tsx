"use client";

import { COMPARISON_TABLE, SAMEFACE_BRAND } from "@/config/sameface";

export default function ComparisonTable() {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-[#6C4DFF] opacity-[0.07] blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 font-heading font-bold text-xs text-[#a78bff] mb-5">
            ⚖️ Clear &amp; Factual Comparison
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
            Sameface vs{" "}
            <span className="gradient-text-violet">Generic AI Video Tools</span>
          </h2>
          <p className="text-base sm:text-lg text-white/50 font-body leading-relaxed">
            Most AI video models were trained on photoreal clips and generate isolated scenes.
            Sameface was architected from the ground up for serialized cartoon continuity.
          </p>
        </div>

        {/* Table */}
        <div className="rounded-3xl border border-white/10 bg-[#0a0718] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.6)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/8">
                  <th className="py-5 px-5 sm:px-7 font-heading font-bold text-xs sm:text-sm text-white/40 uppercase tracking-widest">
                    Workflow Capability
                  </th>
                  <th className="py-5 px-5 sm:px-7 font-heading font-bold text-xs sm:text-sm uppercase tracking-widest bg-[#6C4DFF]/10 border-x border-[#6C4DFF]/20">
                    <span className="gradient-text-violet">{SAMEFACE_BRAND.name}</span>
                  </th>
                  <th className="py-5 px-5 sm:px-7 font-heading font-bold text-xs sm:text-sm text-white/30 uppercase tracking-widest">
                    Generic AI Generators
                  </th>
                  <th className="py-5 px-5 sm:px-7 font-heading font-bold text-xs sm:text-sm text-white/30 uppercase tracking-widest hidden sm:table-cell">
                    Traditional Studio
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 text-xs sm:text-sm font-body">
                {COMPARISON_TABLE.map((row, idx) => (
                  <tr
                    key={row.feature}
                    className="hover:bg-white/[0.025] transition-colors"
                  >
                    <td className="py-4 px-5 sm:px-7 font-bold text-white/80">
                      {row.feature}
                    </td>
                    <td className="py-4 px-5 sm:px-7 font-bold font-heading bg-[#6C4DFF]/5 border-x border-[#6C4DFF]/15">
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-[#6C4DFF]/20 border border-[#6C4DFF]/40 flex items-center justify-center text-[10px] text-[#a78bff] flex-shrink-0">
                          ✓
                        </span>
                        <span className="text-[#a78bff]">{row.sameface}</span>
                      </span>
                    </td>
                    <td className="py-4 px-5 sm:px-7 text-white/35">
                      {row.genericAi}
                    </td>
                    <td className="py-4 px-5 sm:px-7 text-white/35 hidden sm:table-cell">
                      {row.traditional}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Bottom note */}
          <div className="px-7 py-4 border-t border-white/6 flex items-center gap-3 bg-white/[0.02]">
            <div className="w-2 h-2 rounded-full bg-[#6C4DFF] flex-shrink-0" />
            <p className="text-xs text-white/30 font-body">
              Comparison based on publicly available capabilities as of Q4 2025. Features may vary.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
