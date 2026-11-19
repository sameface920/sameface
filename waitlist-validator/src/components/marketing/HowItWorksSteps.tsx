"use client";

import { HOW_IT_WORKS_STEPS } from "@/config/sameface";

const ACCENT_COLORS = ["#6C4DFF", "#FF5C93", "#FFC83D", "#a78bff"];

export default function HowItWorksSteps() {
  return (
    <section id="how-it-works" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[300px] rounded-full bg-[#FFC83D] opacity-[0.05] blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 font-heading font-bold text-xs text-[#FFC83D] mb-5">
            🎬 Simple Production Pipeline
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
            From Idea To Episode{" "}
            <span className="gradient-text-violet">in 4 Steps</span>
          </h2>
          <p className="text-base sm:text-lg text-white/50 font-body leading-relaxed">
            Create consistent episodic series with a production flow built specifically for cartoon creators.
          </p>
        </div>

        {/* Steps grid with connecting line on desktop */}
        <div className="relative">
          {/* Connecting line (desktop only) */}
          <div className="hidden lg:block absolute top-[3.5rem] left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-[#6C4DFF]/50 via-[#FFC83D]/50 to-[#a78bff]/50" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {HOW_IT_WORKS_STEPS.map((s, idx) => {
              const accentColor = ACCENT_COLORS[idx % ACCENT_COLORS.length];
              return (
                <div
                  key={s.step}
                  className="group relative rounded-3xl border border-white/10 bg-[#0a0718] p-6 hover:border-white/20 transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                >
                  {/* Subtle gradient bg */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background: `radial-gradient(ellipse at top center, ${accentColor}12 0%, transparent 70%)`,
                    }}
                  />

                  <div className="relative z-10">
                    {/* Step number */}
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className="relative w-12 h-12 rounded-2xl flex items-center justify-center font-heading font-black text-xl border"
                        style={{
                          borderColor: accentColor + "40",
                          background: accentColor + "18",
                          color: accentColor,
                          boxShadow: `0 0 20px ${accentColor}25`,
                        }}
                      >
                        {s.step}
                        {/* Dot on connecting line */}
                        <div
                          className="hidden lg:block absolute -top-[calc(1.5rem+1px)] left-1/2 -translate-x-1/2 w-2 h-2 rounded-full"
                          style={{ background: accentColor }}
                        />
                      </div>
                      <span
                        className="text-[10px] font-heading font-black uppercase tracking-widest px-2.5 py-1 rounded-full border"
                        style={{
                          color: accentColor,
                          borderColor: accentColor + "30",
                          background: accentColor + "12",
                        }}
                      >
                        {s.tag}
                      </span>
                    </div>

                    <h3 className="text-lg font-black font-heading text-white mb-3">
                      {s.title}
                    </h3>
                    <p className="text-xs sm:text-sm font-body text-white/50 leading-relaxed group-hover:text-white/65 transition-colors">
                      {s.desc}
                    </p>

                    <div
                      className="mt-6 pt-4 border-t border-white/8 flex items-center gap-1.5 text-[11px] font-heading font-bold"
                      style={{ color: accentColor + "aa" }}
                    >
                      Step {idx + 1} of 4
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="group-hover:translate-x-1 transition-transform">
                        <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
