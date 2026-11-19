"use client";

import { SAMEFACE_BRAND } from "@/config/sameface";

const FEATURES = [
  {
    icon: "✍️",
    badge: "Automation",
    title: "Script to Storyboard Scenes",
    desc: "Type an idea or paste a full screenplay. Sameface parses character actions, dialogue, emotion tags, and camera shots into an editable storyboard in seconds.",
    gradient: "from-[#6C4DFF]/30 to-[#4a35cc]/10",
    glowColor: "rgba(108,77,255,0.3)",
    iconBg: "bg-[#6C4DFF]/20 border-[#6C4DFF]/30",
    badgeColor: "text-[#a78bff] bg-[#6C4DFF]/15 border-[#6C4DFF]/25",
  },
  {
    icon: "🎙️",
    badge: "Global Voices",
    title: "Voices & Multilingual Lip-Sync",
    desc: "Assign character voices that stay consistent across episodes. Phoneme-level acoustic modeling syncs mouth movements naturally to English, Spanish, Japanese, and 120+ languages.",
    gradient: "from-[#FFC83D]/20 to-[#e6a800]/10",
    glowColor: "rgba(255,200,61,0.25)",
    iconBg: "bg-[#FFC83D]/15 border-[#FFC83D]/25",
    badgeColor: "text-[#FFC83D] bg-[#FFC83D]/10 border-[#FFC83D]/20",
  },
  {
    icon: "🎨",
    badge: "Aesthetic Control",
    title: "6 Tuned Cartoon Styles",
    desc: "Switch between 3D Pixar, Modern 2D Vector, Japanese Anime, 1930s Rubberhose, Comic Book, and Claymation. Each style preserves your character's bone geometry.",
    gradient: "from-[#FF5C93]/20 to-[#cc2a5e]/10",
    glowColor: "rgba(255,92,147,0.25)",
    iconBg: "bg-[#FF5C93]/15 border-[#FF5C93]/25",
    badgeColor: "text-[#FF5C93] bg-[#FF5C93]/10 border-[#FF5C93]/20",
  },
  {
    icon: "🚀",
    badge: "Multi-Format",
    title: "Export for Shorts, Reels & YouTube",
    desc: "One-click exports vertical 9:16 for YouTube Shorts, Instagram Reels, and TikTok, or cinematic 16:9 for YouTube series. High-definition 1080p and 4K cinema master.",
    gradient: "from-[#6C4DFF]/20 via-[#FF5C93]/10 to-transparent",
    glowColor: "rgba(108,77,255,0.2)",
    iconBg: "bg-white/10 border-white/15",
    badgeColor: "text-white/70 bg-white/8 border-white/12",
  },
];

export default function FeatureCards() {
  return (
    <section id="features" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full bg-[#6C4DFF] opacity-[0.07] blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 font-heading font-bold text-xs text-[#FF5C93] mb-5">
            ⚡ Built For Cartoon Creators
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
            Everything You Need To{" "}
            <span className="gradient-text-violet">Run An Animation Series</span>
          </h2>
          <p className="text-base sm:text-lg text-white/50 font-body leading-relaxed">
            No complicated 3D rigging. No expensive frame-by-frame animation costs. Just clean, predictable cartoon production.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FEATURES.map((feat, idx) => (
            <div
              key={feat.title}
              className="group relative rounded-3xl border border-white/10 bg-gradient-to-br p-7 overflow-hidden hover:border-white/20 transition-all duration-300 hover:-translate-y-1"
              style={{
                background: `linear-gradient(135deg, ${feat.gradient.replace("from-", "").replace("to-", "")})`,
                backgroundImage: `linear-gradient(135deg, rgba(15,12,30,0.95) 0%, rgba(15,12,30,0.85) 100%)`,
              }}
            >
              {/* Background gradient accent */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${feat.gradient} opacity-40 group-hover:opacity-60 transition-opacity`}
              />

              {/* Glow on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl blur-xl -z-10"
                style={{ background: feat.glowColor, transform: "scale(0.95)" }}
              />

              <div className="relative z-10">
                {/* Icon & badge row */}
                <div className="flex items-center justify-between mb-5">
                  <div
                    className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-3xl ${feat.iconBg} shadow-inner`}
                  >
                    {feat.icon}
                  </div>
                  <span
                    className={`text-[10px] font-heading font-black uppercase tracking-widest px-3 py-1 rounded-full border ${feat.badgeColor}`}
                  >
                    {feat.badge}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black font-heading text-white mb-3 group-hover:text-white transition-colors">
                  {feat.title}
                </h3>
                <p className="text-sm font-body text-white/55 leading-relaxed group-hover:text-white/70 transition-colors">
                  {feat.desc}
                </p>

                {/* Bottom decoration */}
                <div className="mt-6 pt-4 border-t border-white/8 flex items-center gap-2">
                  <span className="text-[11px] font-heading font-bold text-white/30">
                    Learn more
                  </span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-white/30 group-hover:translate-x-1 transition-transform">
                    <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
