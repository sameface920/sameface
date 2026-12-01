"use client";

import { CARTOON_STYLES } from "@/config/sameface";

const STYLE_GRADIENTS = [
  { bg: "from-[#6C4DFF]/30 to-[#1F1B3A]/50", glow: "#6C4DFF" },
  { bg: "from-[#FF5C93]/25 to-[#1F1B3A]/50", glow: "#FF5C93" },
  { bg: "from-[#FFC83D]/20 to-[#1F1B3A]/50", glow: "#FFC83D" },
  { bg: "from-[#4ade80]/20 to-[#1F1B3A]/50", glow: "#4ade80" },
  { bg: "from-[#a78bff]/25 to-[#1F1B3A]/50", glow: "#a78bff" },
  { bg: "from-[#38bdf8]/20 to-[#1F1B3A]/50", glow: "#38bdf8" },
];

export default function StyleGallery() {
  return (
    <section id="styles" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] rounded-full bg-[#FF5C93] opacity-[0.06] blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[#6C4DFF] opacity-[0.06] blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 font-heading font-bold text-xs text-[#FF5C93] mb-5">
            🎨 Aesthetic Diversity
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
            6 Signature{" "}
            <span className="gradient-text-violet">Cartoon Styles</span>
          </h2>
          <p className="text-base sm:text-lg text-white/50 font-body leading-relaxed">
            Trained specifically on cartoon shading, line weights, and character proportions. Pick your signature look for your series.
          </p>
        </div>

        {/* Style grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CARTOON_STYLES.map((style, idx) => {
            const styleConfig = STYLE_GRADIENTS[idx % STYLE_GRADIENTS.length];
            return (
              <div
                key={style.id}
                className="group relative rounded-3xl border border-white/10 bg-[#0a0718] overflow-hidden hover:border-white/20 transition-all duration-300 hover:-translate-y-1 cursor-pointer"
              >
                {/* Preview area */}
                <div className="relative aspect-video overflow-hidden">
                  {/* Gradient background */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${styleConfig.bg} group-hover:opacity-80 transition-opacity`}
                  />

                  {/* Grid pattern */}
                  <div
                    className="absolute inset-0 opacity-[0.08]"
                    style={{
                      backgroundImage: `radial-gradient(${styleConfig.glow} 1px, transparent 1px)`,
                      backgroundSize: "20px 20px",
                    }}
                  />

                  {/* Center character icon */}
                  <div className="relative z-10 flex flex-col items-center justify-center h-full gap-3">
                    <div
                      className="w-16 h-16 rounded-2xl border flex items-center justify-center p-2.5 shadow-lg group-hover:scale-105 transition-transform duration-300"
                      style={{
                        borderColor: styleConfig.glow + "40",
                        background: styleConfig.glow + "20",
                        boxShadow: `0 0 30px ${styleConfig.glow}30`,
                      }}
                    >
                      <img
                        src="/sameface-logo.svg"
                        alt={style.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span
                      className="text-[10px] font-heading font-bold px-3 py-1 rounded-full border"
                      style={{
                        color: styleConfig.glow,
                        borderColor: styleConfig.glow + "40",
                        background: styleConfig.glow + "15",
                      }}
                    >
                      {style.name}
                    </span>
                  </div>

                  {/* "Preview Placeholder" watermark */}
                  <div className="absolute top-3 right-3 text-[9px] font-mono text-white/20 uppercase tracking-wider">
                    Preview
                  </div>
                </div>

                {/* Card content */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-black font-heading text-white group-hover:text-white transition-colors">
                      {style.name}
                    </h3>
                    <span
                      className="text-[10px] font-bold font-heading"
                      style={{ color: styleConfig.glow }}
                    >
                      {style.tagline}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-body text-white/45 leading-relaxed group-hover:text-white/60 transition-colors">
                    {style.description}
                  </p>
                </div>

                {/* Bottom hover accent line */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: `linear-gradient(90deg, transparent, ${styleConfig.glow}, transparent)` }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
