"use client";

import { USE_CASES } from "@/config/sameface";

const USE_CASE_ACCENTS = [
  { glow: "#6C4DFF", bg: "from-[#6C4DFF]/20" },
  { glow: "#FF5C93", bg: "from-[#FF5C93]/15" },
  { glow: "#FFC83D", bg: "from-[#FFC83D]/15" },
  { glow: "#4ade80", bg: "from-[#4ade80]/12" },
  { glow: "#a78bff", bg: "from-[#a78bff]/15" },
  { glow: "#38bdf8", bg: "from-[#38bdf8]/12" },
];

export default function UseCasesSection() {
  return (
    <section className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute bottom-0 right-1/3 w-[400px] h-[300px] rounded-full bg-[#6C4DFF] opacity-[0.07] blur-[80px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 font-heading font-bold text-xs text-[#a78bff] mb-5">
            🎯 Versatile Cartoon Formats
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
            Who Is{" "}
            <span className="gradient-text-violet">Sameface Built For?</span>
          </h2>
          <p className="text-base sm:text-lg text-white/50 font-body leading-relaxed">
            From solo short-form creators to educational studios and brand mascots — keep character identity locked in every category.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {USE_CASES.map((uc, idx) => {
            const accent = USE_CASE_ACCENTS[idx % USE_CASE_ACCENTS.length];
            return (
              <div
                key={uc.title}
                className="group relative rounded-3xl border border-white/10 bg-[#0a0718] p-6 hover:border-white/20 transition-all duration-300 hover:-translate-y-1 overflow-hidden"
              >
                {/* Gradient bg */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${accent.bg} to-transparent opacity-40 group-hover:opacity-60 transition-opacity`}
                />

                <div className="relative z-10">
                  {/* Icon */}
                  <div
                    className="w-14 h-14 rounded-2xl border flex items-center justify-center text-2xl mb-5"
                    style={{
                      borderColor: accent.glow + "35",
                      background: accent.glow + "18",
                      boxShadow: `0 0 20px ${accent.glow}20`,
                    }}
                  >
                    {uc.icon}
                  </div>

                  <h3 className="text-lg font-black font-heading text-white mb-2">
                    {uc.title}
                  </h3>
                  <p className="text-xs sm:text-sm font-body text-white/50 leading-relaxed group-hover:text-white/65 transition-colors">
                    {uc.desc}
                  </p>
                </div>

                {/* Bottom accent */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(90deg, transparent, ${accent.glow}, transparent)` }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
