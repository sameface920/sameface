"use client";

import { useState, useRef, useEffect } from "react";
import { SAMEFACE_BRAND } from "@/config/sameface";

const SCENES = [
  {
    id: 1,
    tag: "Scene 01",
    title: "Pilot: Forest Dawn Discovery",
    camera: "Wide Cinematic · 35mm · Warm Rim Light",
    expression: "Awestruck Smile",
    accent: "#6C4DFF",
    bg: "from-[#6C4DFF]/30 via-[#1a1238] to-[#080612]",
    driftText: "❌ Face warped into different character, outfit altered",
    lockedText: "✅ Locked Seed #01 · 99.98% Identity Stability",
  },
  {
    id: 2,
    tag: "Scene 04",
    title: "Action: Rooftop Sky Glider",
    camera: "Action Dynamic Tracking · Neon Rain",
    expression: "Determined Hero Focus",
    accent: "#FF5C93",
    bg: "from-[#FF5C93]/25 via-[#1a1238] to-[#080612]",
    driftText: "❌ Head shape changed, goggles melted into fur",
    lockedText: "✅ Locked Seed #01 · Consistent Anatomy in Motion",
  },
  {
    id: 3,
    tag: "Scene 12",
    title: "Night: Campfire Starlight",
    camera: "Close-up 85mm · Flickering Fire Ember Glow",
    expression: "Gentle Chuckle & Speech",
    accent: "#FFC83D",
    bg: "from-[#FFC83D]/20 via-[#1a1238] to-[#080612]",
    driftText: "❌ Character age morphed, eye colors mismatched",
    lockedText: "✅ Locked Seed #01 · Exact Same Facial Proportions",
  },
];

export default function DemoReel() {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [sliderPos, setSliderPos] = useState(50); // percentage 0 to 100
  const [isPlaying, setIsPlaying] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  // Auto-play cycling scenes every 5 seconds if not dragging
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setActiveSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  const scene = SCENES[activeSceneIdx];

  const handlePointerDown = () => {
    isDraggingRef.current = true;
    setIsPlaying(false);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <div className="relative mx-auto max-w-6xl">
      {/* Section Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 text-xs font-heading font-bold text-white/70 mb-4">
          <span className="w-2 h-2 rounded-full bg-[#FF5C93] animate-ping-slow" />
          Interactive Studio Canvas
        </div>
        <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
          Drag The Slider: <span className="gradient-text-violet">See Character Lock In Action</span>
        </h2>
        <p className="text-sm sm:text-base text-white/55 font-body max-w-2xl mx-auto leading-relaxed">
          Generic AI tools morph and warp characters between scenes. Sameface locks your character&apos;s
          unique facial DNA so every scene stars the exact same personality.
        </p>
      </div>

      {/* Main Studio Display Card */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0d0920] shadow-[0_40px_120px_rgba(0,0,0,0.8),0_0_80px_rgba(108,77,255,0.15)]">

        {/* Studio Window Title Bar */}
        <div className="flex flex-wrap items-center justify-between px-5 py-3.5 border-b border-white/8 bg-white/[0.03] gap-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-[#FF5C93]" />
            <div className="w-3 h-3 rounded-full bg-[#FFC83D]" />
            <div className="w-3 h-3 rounded-full bg-[#6C4DFF]" />
            <span className="ml-3 text-xs font-mono text-white/40 hidden sm:inline">
              sameface-v3.4-studio // {scene.tag}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-heading font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live DNA Lock: 99.98%
            </div>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-3 py-1 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 text-xs font-heading font-bold transition-all cursor-pointer"
            >
              {isPlaying ? "⏸ Pause Cycle" : "▶ Auto Cycle"}
            </button>
          </div>
        </div>

        {/* Video Comparison Canvas */}
        <div
          ref={containerRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className="relative aspect-[16/10] sm:aspect-video w-full overflow-hidden select-none cursor-ew-resize bg-black"
        >
          {/* BACKGROUND ANIMATION */}
          <div className={`absolute inset-0 bg-gradient-to-br ${scene.bg} transition-all duration-700`} />

          {/* Grid lines overlay */}
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />

          {/* RIGHT SIDE: WITH SAMEFACE (LOCKED SEED) */}
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className="flex flex-col items-center gap-4 text-center">
              {/* Character Badge with Glow */}
              <div className="relative">
                <div
                  className="absolute inset-0 rounded-3xl blur-2xl opacity-60 transition-all duration-700"
                  style={{ background: scene.accent, transform: "scale(1.2)" }}
                />
                <div className="relative w-32 h-32 sm:w-48 sm:h-48 rounded-3xl border-2 border-white/20 bg-[#0e0924] p-4 flex items-center justify-center shadow-2xl">
                  <img
                    src={SAMEFACE_BRAND.logo}
                    alt="Locked Character"
                    className="w-full h-full object-contain animate-bounce-gentle"
                  />
                  {/* Lock Watermark Badge */}
                  <div
                    className="absolute -top-3 -right-3 px-3 py-1 rounded-full text-black font-heading font-black text-xs shadow-lg"
                    style={{ background: scene.accent }}
                  >
                    🔒 LOCKED
                  </div>
                </div>
              </div>

              {/* Status Pills */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-emerald-500/40 text-emerald-300 text-xs font-heading font-bold">
                <span>✓</span>
                <span>{scene.lockedText}</span>
              </div>
              <p className="text-xs text-white/50 font-body">
                {scene.camera} · {scene.expression}
              </p>
            </div>
          </div>

          {/* LEFT SIDE: WITHOUT SAMEFACE (DRIFTING / MORPHING) - CLIPPED VIA SLIDER */}
          <div
            className="absolute inset-0 overflow-hidden bg-[#180a14]/90 backdrop-blur-sm"
            style={{ width: `${sliderPos}%` }}
          >
            {/* Inner container with full width so content doesn't squeeze */}
            <div
              className="absolute inset-0 flex items-center justify-center p-6"
              style={{ width: containerRef.current?.clientWidth || "100%" }}
            >
              <div className="flex flex-col items-center gap-4 text-center">
                {/* Morphed character mockup */}
                <div className="relative">
                  <div className="absolute inset-0 rounded-3xl blur-2xl opacity-40 bg-red-600/40" />
                  <div className="relative w-32 h-32 sm:w-48 sm:h-48 rounded-3xl border-2 border-red-500/40 bg-[#1f0a14] p-4 flex items-center justify-center filter hue-rotate-90 saturate-50 blur-[0.6px]">
                    <img
                      src={SAMEFACE_BRAND.logo}
                      alt="Drifting character"
                      className="w-full h-full object-contain opacity-60 scale-90"
                    />
                    <div className="absolute -top-3 -left-3 px-3 py-1 rounded-full bg-red-500 text-white font-heading font-black text-xs shadow-lg">
                      ⚠️ DRIFT ERROR
                    </div>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-red-500/40 text-red-300 text-xs font-heading font-bold">
                  <span>{scene.driftText}</span>
                </div>
                <p className="text-xs text-red-300/60 font-body">
                  Face mismatched from pilot episode
                </p>
              </div>
            </div>
          </div>

          {/* SLIDER SPLIT LINE */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-30 shadow-[0_0_15px_rgba(255,255,255,0.8)]"
            style={{ left: `${sliderPos}%` }}
          >
            {/* Center Handle Handle */}
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white text-black shadow-2xl flex items-center justify-center text-xs font-black font-heading border-2 border-[#6C4DFF] hover:scale-110 active:scale-95 transition-transform">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M8 7l-5 5 5 5M16 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          {/* Corner Labels */}
          <div className="absolute top-4 left-4 z-20 pointer-events-none">
            <span className="px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-red-500/30 text-red-400 font-heading font-bold text-xs">
              Without Sameface (Drifting)
            </span>
          </div>
          <div className="absolute top-4 right-4 z-20 pointer-events-none">
            <span className="px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-[#6C4DFF]/40 text-[#a78bff] font-heading font-bold text-xs">
              With Sameface (Locked DNA)
            </span>
          </div>

          {/* Bottom Hint */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
            <span className="px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white/50 text-[11px] font-heading font-bold">
              👈 Drag slider to compare consistency 👉
            </span>
          </div>
        </div>

        {/* Scene Selection Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-white/8 divide-y sm:divide-y-0 sm:divide-x divide-white/8 bg-[#0a0718]">
          {SCENES.map((sc, idx) => {
            const isSelected = activeSceneIdx === idx;
            return (
              <button
                key={sc.id}
                onClick={() => {
                  setActiveSceneIdx(idx);
                  setIsPlaying(false);
                }}
                className={`p-4 text-left transition-all cursor-pointer ${
                  isSelected ? "bg-white/[0.08]" : "hover:bg-white/[0.03]"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className="text-[10px] font-heading font-bold px-2 py-0.5 rounded-md"
                    style={{
                      background: isSelected ? `${sc.accent}30` : "rgba(255,255,255,0.06)",
                      color: isSelected ? sc.accent : "rgba(255,255,255,0.5)",
                      border: `1px solid ${isSelected ? sc.accent + "60" : "rgba(255,255,255,0.1)"}`,
                    }}
                  >
                    {sc.tag}
                  </span>
                  {isSelected && (
                    <span className="text-[10px] text-emerald-400 font-mono font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Active Scene
                    </span>
                  )}
                </div>
                <div className="text-sm font-black font-heading text-white truncate">
                  {sc.title}
                </div>
                <div className="text-xs text-white/40 font-body truncate mt-0.5">
                  {sc.expression} · {sc.camera.split("·")[0]}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
