"use client";

import { useState } from "react";
import { SAMEFACE_BRAND } from "@/config/sameface";

const CHARACTERS = [
  {
    id: "pip",
    name: "Pip The Aviator Bear",
    tagline: "Adventure Series · 3D Pixar Style",
    seed: "#SF-8921",
    matchScore: "99.98%",
    episodes: "24 Episodes Produced",
    voice: "Warm, energetic, playful (EN / ES)",
    accent: "#6C4DFF",
    scenes: [
      { ep: "E01", title: "Pilot: The Honeycomb Compass", desc: "First introduction inside rustic bedroom with morning sunlight", accent: "#6C4DFF" },
      { ep: "E04", title: "Action: Cloud Glider Chase", desc: "High-octane flight scene with identical locked ear and muzzle geometry", accent: "#FF5C93" },
      { ep: "E12", title: "Emotional: The Lost Constellation", desc: "Sub-pixel mouth movements and subtle bittersweet farewell", accent: "#FFC83D" },
      { ep: "E24", title: "Season Finale: Golden Horizon", desc: "Dramatic sunset rim-lighting in full aviator uniform", accent: "#a78bff" },
    ],
  },
  {
    id: "kiko",
    name: "Kiko The Cyber Fox",
    tagline: "Sci-Fi Thriller · Modern Anime Style",
    seed: "#SF-4102",
    matchScore: "99.94%",
    episodes: "18 Episodes Produced",
    voice: "Sleek, witty, fast-talking (JP / EN)",
    accent: "#FF5C93",
    scenes: [
      { ep: "E01", title: "Pilot: Neon Market Heist", desc: "Reflective puddle reflections in cyberpunk underground street", accent: "#FF5C93" },
      { ep: "E05", title: "Action: Monorail Rooftop Sprint", desc: "Wind-whipped fur with exact facial landmark lock at 60fps", accent: "#6C4DFF" },
      { ep: "E11", title: "Dialogue: Hologram Tea Shop", desc: "Phoneme-matched Japanese lip-sync across long narrative scene", accent: "#FFC83D" },
      { ep: "E18", title: "Finale: The Core Override", desc: "High-contrast dynamic anime shading with locked eye contours", accent: "#38bdf8" },
    ],
  },
  {
    id: "barnaby",
    name: "Barnaby The Detective Owl",
    tagline: "Mystery Noir · 1930s Rubberhose",
    seed: "#SF-1094",
    matchScore: "99.99%",
    episodes: "30 Episodes Produced",
    voice: "Deep, inquisitive, baritone (EN / FR)",
    accent: "#FFC83D",
    scenes: [
      { ep: "E01", title: "Pilot: The Midnight Feather", desc: "Black-and-white grainy film aesthetic with vintage ink line weight", accent: "#FFC83D" },
      { ep: "E08", title: "Clue: Magnifying Glass Clue", desc: "Distortion lens effect while preserving character eye shape", accent: "#6C4DFF" },
      { ep: "E17", title: "Interrogation: Jazz Club Speakeasy", desc: "Shadowed saxophone lighting and rubberhose bouncy walk cycle", accent: "#FF5C93" },
      { ep: "E30", title: "Finale: The Grand Reveal", desc: "Classic monocle glint with vintage halftone newspaper print", accent: "#4ade80" },
    ],
  },
  {
    id: "maya",
    name: "Maya The Galactic Cadet",
    tagline: "Educational Series · Modern 2D Vector",
    seed: "#SF-7731",
    matchScore: "99.96%",
    episodes: "40 Episodes Produced",
    voice: "Curious, articulate, inspiring (EN / HI / PT)",
    accent: "#4ade80",
    scenes: [
      { ep: "E01", title: "Pilot: What Makes Gravity Work?", desc: "Bright educational classroom setting with clean flat vectors", accent: "#4ade80" },
      { ep: "E14", title: "Experiment: Inside The Volcano", desc: "Magma glow lighting while maintaining crisp geometric lines", accent: "#FFC83D" },
      { ep: "E28", title: "Spaceflight: Orbiting Saturn's Rings", desc: "Zero-G floating hair physics with locked facial symmetry", accent: "#6C4DFF" },
      { ep: "E40", title: "Graduation: Chief Science Officer", desc: "Full ceremony with medals, banners, and signature smile", accent: "#FF5C93" },
    ],
  },
];

export default function CastSection() {
  const [selectedCharId, setSelectedCharId] = useState(CHARACTERS[0].id);
  const [showMesh, setShowMesh] = useState(false);

  const character = CHARACTERS.find((c) => c.id === selectedCharId) || CHARACTERS[0];

  return (
    <section id="character-lock" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Background radial glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-1/3 left-1/4 w-[500px] h-[400px] rounded-full opacity-[0.08] blur-[120px] transition-all duration-700"
          style={{ background: character.accent }}
        />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] rounded-full bg-[#6C4DFF] opacity-[0.06] blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 font-heading font-bold text-xs text-[#a78bff] mb-5">
            ⭐ The Breakthrough Innovation
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
            Meet The Cast &amp;{" "}
            <span className="gradient-text-violet">Character DNA Lock™</span>
          </h2>
          <p className="text-base sm:text-lg text-white/55 font-body leading-relaxed">
            Other AI video models change your character&apos;s face in every scene. With Sameface,
            you register your character once in the Cast Vault, lock their DNA seed, and produce
            hundreds of episodes without hiring an animator.
          </p>
        </div>

        {/* Character Selector Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {CHARACTERS.map((char) => {
            const isSelected = char.id === character.id;
            return (
              <button
                key={char.id}
                onClick={() => setSelectedCharId(char.id)}
                className={`flex-shrink-0 flex items-center gap-3 px-5 py-3 rounded-2xl border font-heading font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  isSelected
                    ? "bg-white/[0.08] text-white shadow-lg"
                    : "bg-white/[0.02] border-white/8 text-white/50 hover:text-white/80 hover:bg-white/[0.04]"
                }`}
                style={{
                  borderColor: isSelected ? char.accent : "rgba(255,255,255,0.08)",
                  boxShadow: isSelected ? `0 0 24px ${char.accent}30` : "none",
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: char.accent }}
                />
                <span>{char.name.split(" ")[0]} ({char.tagline.split("·")[1]?.trim()})</span>
                <span className="text-[10px] text-white/40 font-mono hidden md:inline">
                  {char.seed}
                </span>
              </button>
            );
          })}
        </div>

        {/* Studio Window Card */}
        <div className="relative rounded-3xl border border-white/10 bg-[#0a0718] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.7)]">

          {/* Window Chrome Bar */}
          <div className="px-6 py-4 border-b border-white/8 flex flex-wrap items-center justify-between bg-white/[0.03] gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-[#FF5C93]" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#FFC83D]" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#6C4DFF]" />
              <span className="ml-3 text-xs font-mono text-white/40">
                cast-vault // {character.seed} // {character.name}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowMesh(!showMesh)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-heading font-bold transition-all cursor-pointer ${
                  showMesh
                    ? "bg-[#6C4DFF] border-[#6C4DFF] text-white shadow-[0_0_15px_rgba(108,77,255,0.4)]"
                    : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                }`}
              >
                {showMesh ? "✓ 68-Point Face Mesh Visible" : "👁 Toggle Facial Landmark Mesh"}
              </button>
              <span className="text-[10px] font-heading font-bold px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 uppercase tracking-wider">
                ✓ DNA Locked
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">

            {/* Left: Anchor Character Profile */}
            <div className="lg:col-span-4 p-8 border-b lg:border-b-0 lg:border-r border-white/8 flex flex-col items-center text-center bg-white/[0.01]">

              {/* Character Avatar with Landmark Overlay Option */}
              <div className="relative mb-6">
                <div
                  className="absolute inset-0 rounded-3xl blur-2xl opacity-40 transition-all duration-700"
                  style={{ background: character.accent, transform: "scale(1.15)" }}
                />
                <div className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-3xl border-2 border-white/15 bg-[#0e0924] p-4 flex items-center justify-center shadow-[0_0_40px_rgba(0,0,0,0.8)] overflow-hidden">
                  <img
                    src={SAMEFACE_BRAND.logo}
                    alt={character.name}
                    className="w-full h-full object-contain"
                  />

                  {/* 68-Point Mesh Overlay Simulator */}
                  {showMesh && (
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center pointer-events-none animate-fade-in">
                      {/* Simulated Landmark Dots */}
                      <div className="relative w-32 h-32 border border-[#6C4DFF]/60 rounded-full flex items-center justify-center">
                        <div className="absolute w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80] top-8 left-8" />
                        <div className="absolute w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#4ade80] top-8 right-8" />
                        <div className="absolute w-1.5 h-1.5 rounded-full bg-[#FFC83D] shadow-[0_0_8px_#FFC83D] top-16" />
                        <div className="absolute w-6 h-1 rounded-full bg-[#FF5C93] shadow-[0_0_8px_#FF5C93] bottom-8" />
                        <div className="absolute inset-2 border border-dashed border-emerald-400/40 rounded-full" />
                        <div className="absolute top-1 text-[9px] font-mono text-emerald-400 font-bold">
                          68 PTS LOCKED
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Seed Badge */}
                <div
                  className="absolute -top-3 -right-3 px-3 py-1 rounded-full text-black font-heading font-black text-xs shadow-lg"
                  style={{ background: character.accent }}
                >
                  🔒 {character.seed}
                </div>
              </div>

              <h3 className="text-xl sm:text-2xl font-black font-heading text-white mb-1">
                {character.name}
              </h3>
              <p className="text-xs font-heading font-bold text-white/50 mb-6">
                {character.tagline}
              </p>

              {/* Stats Box */}
              <div className="w-full space-y-2.5 text-xs font-body mb-6">
                <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl border border-white/8 bg-white/[0.03]">
                  <span className="text-white/50">Facial Consistency</span>
                  <span className="font-heading font-black text-emerald-400">{character.matchScore}</span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl border border-white/8 bg-white/[0.03]">
                  <span className="text-white/50">Series Output</span>
                  <span className="font-heading font-bold text-white">{character.episodes}</span>
                </div>
                <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl border border-white/8 bg-white/[0.03]">
                  <span className="text-white/50">Voice Model</span>
                  <span className="font-heading font-bold text-[#FFC83D] truncate max-w-[150px]">{character.voice}</span>
                </div>
              </div>

              {/* Radial Accuracy Indicator */}
              <div className="w-full flex items-center justify-between text-[11px] font-heading font-bold">
                <span className="text-white/40">Face Landmark Score</span>
                <div className="flex-1 mx-3 h-2 rounded-full bg-white/8 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: character.matchScore,
                      background: `linear-gradient(90deg, #6C4DFF, ${character.accent})`,
                    }}
                  />
                </div>
                <span style={{ color: character.accent }}>{character.matchScore}</span>
              </div>
            </div>

            {/* Right: Scene Variations Across Episodes */}
            <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-xs font-heading font-bold uppercase tracking-widest text-white/40">
                    1 Locked Face · 4 Diverse Episodes · Zero Character Drift
                  </span>
                  <span className="text-xs font-mono text-[#a78bff]">
                    {character.episodes}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                  {character.scenes.map((scene) => (
                    <div
                      key={scene.title}
                      className="group p-5 rounded-2xl border border-white/8 bg-white/[0.03] hover:bg-white/[0.06] hover:border-white/15 transition-all duration-300 cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span
                          className="text-[10px] font-heading font-bold px-2.5 py-1 rounded-md border"
                          style={{
                            color: scene.accent,
                            borderColor: scene.accent + "40",
                            background: scene.accent + "15",
                          }}
                        >
                          {scene.ep}
                        </span>
                        <span className="text-xs text-white/30 font-mono">🔒 Locked Seed</span>
                      </div>
                      <h4 className="font-heading font-bold text-sm text-white mb-1.5 group-hover:text-white transition-colors">
                        {scene.title}
                      </h4>
                      <p className="text-xs font-body text-white/50 leading-relaxed group-hover:text-white/70 transition-colors">
                        {scene.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Feature Callout */}
              <div className="p-4 rounded-2xl border border-dashed border-[#6C4DFF]/30 bg-[#6C4DFF]/5 flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">🎭</span>
                <div>
                  <h5 className="font-heading font-bold text-xs text-white mb-1">
                    Costume, Emotion &amp; Lighting Flexibility
                  </h5>
                  <p className="text-xs font-body text-white/50 leading-relaxed">
                    Change outfits, switch camera angles, age your character, or direct intense dramatic emotions.
                    The core facial geometry remains 100% true to your original vision.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
