"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Hero } from "./components/Hero";
import SfThemeToggle from "@/components/sf/SfThemeToggle";
import SfLogo from "@/components/sf/SfLogo";

// ─── Style Presets ───────────────────────────────────────────────────
const STYLE_PRESETS = [
  { id: "pixar", label: "Pixar 3D CGI", badge: "Most Popular", desc: "Studio lighting, volumetric subsurface skin, micro-fur physics" },
  { id: "anime", label: "Japanese Shonen Anime", badge: "Trending", desc: "Dynamic line-art, sakuga action frames, cel-shaded shaders" },
  { id: "ghibli", label: "Ghibli Watercolor", badge: "Artistic", desc: "Hand-painted aesthetic, lush organic backgrounds, soft lighting" },
  { id: "comic", label: "Modern Marvel Comic", badge: "Stylized", desc: "Halftone dot patterns, ink contours, high-contrast cinematic shadows" },
  { id: "clay", label: "Claymation Stop-Motion", badge: "Signature", desc: "Tactile plasticine texture, 12fps thumbprint details, physical depth" },
];

// ─── Global Languages ────────────────────────────────────────────────
const GLOBAL_LANGUAGES = [
  { code: "en-US", name: "English (US Studio)", flag: "🇺🇸", sample: "Welcome back! In today's episode, we explore uncharted territory." },
  { code: "ja-JP", name: "Japanese (Anime VA)", flag: "🇯🇵", sample: "おかえりなさい！今日のエピソードでは未知の領域を探検します。" },
  { code: "es-ES", name: "Spanish (Castilian/LatAm)", flag: "🇪🇸", sample: "¡Bienvenidos de nuevo! Hoy exploramos territorio desconocido." },
  { code: "fr-FR", name: "French (Parisian Studio)", flag: "🇫🇷", sample: "Bienvenue à tous ! Dans cet épisode, nous explorons l'inconnu." },
  { code: "de-DE", name: "German (Cinematic)", flag: "🇩🇪", sample: "Willkommen zurück! In der heutigen Folge erkunden wir Neuland." },
  { code: "pt-BR", name: "Portuguese (Brazil)", flag: "🇧🇷", sample: "Bem-vindos de volta! No episódio de hoje, exploramos novos mundos." },
  { code: "hi-IN", name: "Hindi (Indian Regional)", flag: "🇮🇳", sample: "वापस स्वागत है! आज के एपिसोड में हम एक नई दुनिया की खोज करेंगे।" },
  { code: "zh-CN", name: "Mandarin (Studio Voice)", flag: "🇨🇳", sample: "欢迎回来！在今天的剧集中，我们将探索未知的全新领域。" },
];

// ─── Studio Timeline Scenes ───────────────────────────────────────────
const STUDIO_SCENES = [
  {
    num: "01",
    title: "Character Introduction & DNA Lock",
    camera: "Dolly Zoom In · 35mm Prime",
    lighting: "Golden Hour Studio Neon",
    expression: "Confident Smile",
    duration: "00:00 - 00:08",
    previewText: "Character facial landmarks locked with 99.98% keypoint stability across continuous lighting changes.",
  },
  {
    num: "02",
    title: "High-Octane Kinetic Action",
    camera: "Dynamic 360° Arc Tracking · 120fps",
    lighting: "Cyberpunk Night Luminescence",
    expression: "Determined Focus",
    duration: "00:08 - 00:24",
    previewText: "Zero clothing or facial distortion during rapid multi-axis acrobatic movement sequences.",
  },
  {
    num: "03",
    title: "Dialogue & Phoneme Lip-Sync",
    camera: "Over-the-Shoulder Medium Close · 50mm",
    lighting: "Soft Keylight & Rim Accent",
    expression: "Emotional Nuance",
    duration: "00:24 - 00:46",
    previewText: "Sub-millimeter mouth tracking synchronized to 120+ global languages with micro-breathing cues.",
  },
  {
    num: "04",
    title: "Cinematic Climax & Auto-Export",
    camera: "Wide Panoramic Crane Sweep",
    lighting: "Hyper-Radiant Volumetric Sunset",
    expression: "Triumphant Smirk",
    duration: "00:46 - 01:00",
    previewText: "Master output rendered in uncompressed 4K with auto-generated metadata for YouTube, TikTok & Reels.",
  },
];

// ─── Enterprise Features ──────────────────────────────────────────────
const ENTERPRISE_FEATURES = [
  {
    icon: "🧬",
    title: "Latent Character DNA Lock™ v3.2",
    desc: "While ordinary diffusion models drift faces across cuts, Sameface binds your character's facial topology, costume textures, and bone proportions to a cryptographic seed.",
    tag: "Patented Core IP",
    metric: "99.98% Facial Consistency",
  },
  {
    icon: "🌐",
    title: "Universal 120+ Language Dubbing",
    desc: "Generate once, broadcast worldwide. Native phoneme-to-viseme lip synchronization across English, Spanish, Japanese, French, German, Mandarin, Hindi, and 115+ more.",
    tag: "Global Engine",
    metric: "Sub-frame acoustic sync",
  },
  {
    icon: "🎥",
    title: "Virtual Director Camera Controls",
    desc: "Full cinematic freedom. Direct camera motion with Dolly, Crane, 3D Orbit, Dutch Angle, and variable focal lengths (18mm to 85mm anamorphic).",
    tag: "Cinematic Studio",
    metric: "6-DOF Camera Rig",
  },
  {
    icon: "⚡",
    title: "Autonomous Script-to-Screen Engine",
    desc: "Feed a screenplay or raw concept prompt. Our multi-agent LLM decomposes scenes, writes character storyboards, assigns voice actors, and automates cutaways.",
    tag: "Zero Overhead",
    metric: "< 90s Render per minute",
  },
  {
    icon: "📡",
    title: "Omni-Channel Auto-Publisher",
    desc: "Connect your YouTube, TikTok, Instagram, and X accounts. Automatically generate viral titles, localized hashtags, animated thumbnails, and schedule distribution globally.",
    tag: "High Velocity",
    metric: "4 Platforms simultaneously",
  },
  {
    icon: "🛡️",
    title: "Air-Gapped IP Security & C2PA Provenance",
    desc: "Your proprietary characters and scripts never train open foundation models. Includes cryptographic seeds, C2PA authenticity provenance, and full commercial ownership.",
    tag: "Enterprise Tier",
    metric: "100% Commercial IP Rights",
  },
];

// ─── Global Testimonials ──────────────────────────────────────────────
const GLOBAL_TESTIMONIALS = [
  {
    quote: "We replaced our 12-person storyboard and animation pipeline with Sameface. Our YouTube shorts output jumped from 2 episodes a week to 14, and character continuity is flawless.",
    name: "Marcus Vance",
    role: "Executive Showrunner, Apex Media Labs",
    location: "Los Angeles, CA",
    flag: "🇺🇸",
    stat: "18.4M Subscribers Managed",
  },
  {
    quote: "Our mascot is the heartbeat of our brand. Any facial drift destroys customer trust. Sameface locks our cartoon anchor with pinpoint precision in English, Japanese, and German.",
    name: "Elena Rostova",
    role: "Global Creative Director, Veloce Brands",
    location: "London, UK",
    flag: "🇬🇧",
    stat: "340+ Ads Produced",
  },
  {
    quote: "Anime creators spend months rendering episodic shorts. With Sameface's character DNA seed and Japanese voiceover model, we produce broadcast-quality anime pilots in a single afternoon.",
    name: "Kenji Takahashi",
    role: "Founding Director, Mirai Animation",
    location: "Tokyo, Japan",
    flag: "🇯🇵",
    stat: "6.2M Monthly Views",
  },
  {
    quote: "Localizing our educational cartoon into 8 languages used to take an entire dubbing studio. Now we push one button and have native lip-synced videos ready for global distribution.",
    name: "Dr. Sofia Mendes",
    role: "Chief Content Officer, EduGlobal Studios",
    location: "São Paulo, Brazil",
    flag: "🇧🇷",
    stat: "94 Countries Reached",
  },
];

// ─── Comparison Matrix ────────────────────────────────────────────────
const COMPARISON_ROWS = [
  { feature: "Character Facial Drift Across Scenes", sameface: "0% Drift (DNA Lock)", standardAi: "Changes face every cut", traditional: "Manual drawing required" },
  { feature: "Turnaround Time Per 60s Episode", sameface: "< 90 Seconds", standardAi: "3-5 Hours stitching cuts", traditional: "2-4 Weeks per episode" },
  { feature: "Global Lip-Sync Languages", sameface: "120+ Native Accents", standardAi: "1-5 Rough dubs", traditional: "Expensive studio cost" },
  { feature: "Cost Per Episode", sameface: "~ $0.80", standardAi: "$15-$40 (API failures)", traditional: "$3,500 - $8,000" },
  { feature: "Full Screenplay-to-Video Workflow", sameface: "Autonomous 1-Click", standardAi: "Fragmented tools", traditional: "Director + Animator team" },
  { feature: "Commercial IP Rights", sameface: "100% Client Owned", standardAi: "Shared/Vague Terms", traditional: "Lengthy contracts" },
];

// ─── FAQ Items ────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  {
    q: "How does Sameface guarantee zero character facial drift across multiple episodes?",
    a: "Unlike typical diffusion tools that hallucinate random features on every generation, Sameface uses our proprietary Character DNA Lock™ engine. We extract high-density latent keypoint geometry, skin undertones, hair volume, and clothing signatures into a persistent cryptographic anchor. You can place your character in outer space, a cyberpunk city, or an underwater reef — the face remains 100% identical."
  },
  {
    q: "Is Sameface designed for global creators and enterprise international teams?",
    a: "Yes. Sameface was built for the worldwide market from day one. Our voice and lip-sync engine supports over 120 global languages and regional dialects, including English, Spanish, Japanese, French, German, Mandarin, Portuguese, Hindi, Arabic, Korean, and dozens more. The engine matches micro-phonemes and facial muscle contractions for indistinguishable native lip sync."
  },
  {
    q: "Can I export in 4K resolution and multiple aspect ratios?",
    a: "Absolutely. Sameface outputs broadcast-ready 4K 60fps video. You can toggle between 9:16 vertical (for YouTube Shorts, Instagram Reels, and TikTok), 16:9 widescreen (for YouTube long-form, television, and cinema), and 1:1 square with a single click — no manual cropping or re-rendering needed."
  },
  {
    q: "Do I own 100% of the commercial intellectual property (IP) of my characters?",
    a: "Yes, 100%. All video, audio, character weights, and scripts generated on Sameface are exclusively owned by you for unlimited commercial monetization, licensing, and broadcast worldwide. Furthermore, we never use your private character assets or screenplay prompts to train public AI foundation models."
  },
  {
    q: "Do you offer developer APIs and webhook integrations for enterprise pipelines?",
    a: "Yes. Our enterprise tier includes high-throughput REST and WebSocket APIs, webhooks for render completions, Python and Node.js SDKs, and automated publishing connectors for YouTube Data API v3, TikTok API, and Meta Graph API."
  },
];

export default function NewHomePageClient() {
  const [selectedStyle, setSelectedStyle] = useState("pixar");
  const [selectedLang, setSelectedLang] = useState("en-US");
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9" | "1:1">("16:9");
  const [resolution, setResolution] = useState<"1080p" | "4K">("4K");
  const [isPlaying, setIsPlaying] = useState(false);
  const [renderProgress, setRenderProgress] = useState(100);
  const [promptText, setPromptText] = useState(
    "A brave young animated mascot wearing a brass aviator helmet navigates a neon hovercraft through a rain-soaked futuristic metropolis, cinematic studio lighting, photorealistic cartoon style."
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [annualBilling, setAnnualBilling] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const scrollToStudio = () => {
    const el = document.getElementById("studio");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Auto playback simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setActiveSceneIndex((prev) => (prev + 1) % STUDIO_SCENES.length);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleSimulateGeneration = () => {
    setIsGenerating(true);
    setRenderProgress(12);
    const p1 = setTimeout(() => setRenderProgress(48), 600);
    const p2 = setTimeout(() => setRenderProgress(82), 1200);
    const p3 = setTimeout(() => {
      setRenderProgress(100);
      setIsGenerating(false);
      setIsPlaying(true);
    }, 1800);
    return () => {
      clearTimeout(p1);
      clearTimeout(p2);
      clearTimeout(p3);
    };
  };

  const currentScene = STUDIO_SCENES[activeSceneIndex];
  const currentLang = GLOBAL_LANGUAGES.find((l) => l.code === selectedLang) ?? GLOBAL_LANGUAGES[0];

  return (
    <div className="min-h-screen bg-sf-bg text-sf-text overflow-x-hidden font-sf-body selection:bg-sf-selection">

      {/* ── HERO SECTION (Production Grade) ── */}
      <Hero onScrollToStudio={scrollToStudio} />

      {/* ── INTERACTIVE STUDIO SHOWCASE ── */}
      <section id="studio" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 border-t border-sf-border bg-sf-bg-subtle">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
              Interactive Director Deck
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
              Test Character Consistency In Real Time
            </h2>
            <p className="text-sm sm:text-base text-sf-text-muted">
              Select an artistic style, choose from 120+ localized languages, and scrub through the multi-scene storyboard.
            </p>
          </div>

          {/* Main Studio Console Card */}
          <div className="rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-lg overflow-hidden">
            {/* Top Toolbar */}
            <div className="p-4 sm:p-6 border-b border-sf-border flex flex-wrap items-center justify-between gap-4 bg-sf-surface-sunken">
              {/* Style Presets */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-sf-mono font-bold text-sf-text-muted mr-1">Style:</span>
                {STYLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setSelectedStyle(preset.id)}
                    className={`px-3 py-1.5 rounded-sf-md text-xs font-semibold cursor-pointer transition-all ${
                      selectedStyle === preset.id
                        ? "bg-sf-brand text-sf-text-on-brand shadow-sf-sm"
                        : "bg-sf-surface text-sf-text-muted hover:text-sf-text border border-sf-border"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Language Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-sf-mono font-bold text-sf-text-muted">Audio Dubbing:</span>
                <select
                  aria-label="Audio Dubbing Language"
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="px-3 py-1.5 rounded-sf-md border border-sf-border bg-sf-surface text-sf-text text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sf-focus-ring cursor-pointer"
                >
                  {GLOBAL_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Video Canvas & Director Preview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8">
              {/* Left: Viewport Simulation */}
              <div className="lg:col-span-7 flex flex-col justify-between rounded-sf-lg border border-sf-border bg-sf-surface-sunken p-6 aspect-video relative overflow-hidden">
                {/* Viewport Meta Bar */}
                <div className="flex items-center justify-between text-xs font-sf-mono text-sf-text-muted">
                  <span className="inline-flex items-center gap-1.5 text-sf-success font-bold">
                    <span className="h-2 w-2 rounded-sf-pill bg-sf-success animate-pulse" />
                    DNA LOCK ACTIVE (99.98%)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setResolution(resolution === "4K" ? "1080p" : "4K")}
                      className="px-2 py-0.5 rounded-sf-sm bg-sf-surface border border-sf-border text-sf-brand font-bold text-[10px]"
                    >
                      {resolution} 60fps
                    </button>
                    <button
                      onClick={() => setAspectRatio(aspectRatio === "16:9" ? "9:16" : aspectRatio === "9:16" ? "1:1" : "16:9")}
                      className="px-2 py-0.5 rounded-sf-sm bg-sf-surface border border-sf-border text-sf-text-muted text-[10px]"
                    >
                      {aspectRatio}
                    </button>
                  </div>
                </div>

                {/* Animated Character Graphic */}
                <div className="my-auto py-8 text-center select-none">
                  <div className="text-7xl sm:text-8xl filter drop-shadow-md">
                    🦊
                  </div>
                  <div className="mt-3 text-xs font-sf-mono text-sf-brand font-semibold">
                    Character: "Sam the Fox" · Style: {STYLE_PRESETS.find((s) => s.id === selectedStyle)?.label}
                  </div>
                  <div className="mt-1 text-xs text-sf-text-muted">
                    {currentLang.flag} "{currentLang.sample}"
                  </div>
                </div>

                {/* Progress / Status Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-sf-mono text-sf-text-muted">
                    <span>Scene {currentScene.num}: {currentScene.title}</span>
                    <span>{renderProgress}% Rendered</span>
                  </div>
                  <div className="h-1.5 w-full rounded-sf-pill bg-sf-border overflow-hidden">
                    <div
                      className="h-full bg-sf-brand transition-all duration-300"
                      style={{ width: `${renderProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Right: Scene Parameters & Director Controls */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-sf-mono font-bold text-sf-brand">
                      SCENE SEQUENCE
                    </span>
                    <span className="text-xs font-sf-mono text-sf-text-subtle">
                      {currentScene.duration}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold font-sf-heading text-sf-text">
                    {currentScene.title}
                  </h3>
                  <p className="text-xs text-sf-text-muted mt-1.5 leading-relaxed">
                    {currentScene.previewText}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-sf-mono">
                    <div className="p-2.5 rounded-sf-md border border-sf-border bg-sf-bg-subtle">
                      <span className="text-sf-text-subtle block text-[10px]">Camera Rig</span>
                      <span className="font-semibold text-sf-text">{currentScene.camera}</span>
                    </div>
                    <div className="p-2.5 rounded-sf-md border border-sf-border bg-sf-bg-subtle">
                      <span className="text-sf-text-subtle block text-[10px]">Lighting Rig</span>
                      <span className="font-semibold text-sf-text">{currentScene.lighting}</span>
                    </div>
                  </div>
                </div>

                {/* Timeline Buttons */}
                <div className="space-y-2">
                  <span className="text-xs font-sf-mono font-bold text-sf-text-muted block">
                    Jump to Beat:
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {STUDIO_SCENES.map((scene, idx) => (
                      <button
                        key={scene.num}
                        onClick={() => setActiveSceneIndex(idx)}
                        className={`p-2 rounded-sf-md border text-center transition-all cursor-pointer ${
                          activeSceneIndex === idx
                            ? "border-sf-brand bg-sf-brand-subtle text-sf-brand font-bold"
                            : "border-sf-border bg-sf-surface text-sf-text-muted hover:text-sf-text"
                        }`}
                      >
                        <span className="block text-xs font-sf-mono font-bold">Beat {scene.num}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prompt Input & Action */}
                <div className="space-y-2 pt-2 border-t border-sf-border">
                  <textarea
                    aria-label="Scene prompt script"
                    rows={2}
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    className="w-full p-2.5 rounded-sf-md border border-sf-border bg-sf-surface text-sf-text text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-sf-focus-ring resize-none font-sf-mono"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSimulateGeneration}
                      disabled={isGenerating}
                      className="flex-1 py-2.5 px-4 rounded-sf-md bg-sf-brand hover:bg-sf-brand-hover text-sf-text-on-brand font-bold text-xs shadow-sf-sm transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isGenerating ? "Rendering Episode..." : "⚡ Render Next Beat"}
                    </button>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="py-2.5 px-4 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-bold text-xs transition-all cursor-pointer"
                    >
                      {isPlaying ? "Pause ⏸" : "Play ▶"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE STUDIO SHOWCASE ── */}
      <section id="studio" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 border-t border-sf-border bg-sf-bg-subtle">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
              Interactive Director Deck
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
              Test Character Consistency In Real Time
            </h2>
            <p className="text-sm sm:text-base text-sf-text-muted">
              Select an artistic style, choose from 120+ localized languages, and scrub through the multi-scene storyboard.
            </p>
          </div>

          {/* Main Studio Console Card */}
          <div className="rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-lg overflow-hidden">
            {/* Top Toolbar */}
            <div className="p-4 sm:p-6 border-b border-sf-border flex flex-wrap items-center justify-between gap-4 bg-sf-surface-sunken">
              {/* Style Presets */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-sf-mono font-bold text-sf-text-muted mr-1">Style:</span>
                {STYLE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setSelectedStyle(preset.id)}
                    className={`px-3 py-1.5 rounded-sf-md text-xs font-semibold cursor-pointer transition-all ${
                      selectedStyle === preset.id
                        ? "bg-sf-brand text-sf-text-on-brand shadow-sf-sm"
                        : "bg-sf-surface text-sf-text-muted hover:text-sf-text border border-sf-border"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Language Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-sf-mono font-bold text-sf-text-muted">Audio Dubbing:</span>
                <select
                  aria-label="Audio Dubbing Language"
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="px-3 py-1.5 rounded-sf-md border border-sf-border bg-sf-surface text-sf-text text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sf-focus-ring cursor-pointer"
                >
                  {GLOBAL_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Video Canvas & Director Preview Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8">
              {/* Left: Viewport Simulation */}
              <div className="lg:col-span-7 flex flex-col justify-between rounded-sf-lg border border-sf-border bg-sf-surface-sunken p-6 aspect-video relative overflow-hidden">
                {/* Viewport Meta Bar */}
                <div className="flex items-center justify-between text-xs font-sf-mono text-sf-text-muted">
                  <span className="inline-flex items-center gap-1.5 text-sf-success font-bold">
                    <span className="h-2 w-2 rounded-sf-pill bg-sf-success animate-pulse" />
                    DNA LOCK ACTIVE (99.98%)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setResolution(resolution === "4K" ? "1080p" : "4K")}
                      className="px-2 py-0.5 rounded-sf-sm bg-sf-surface border border-sf-border text-sf-brand font-bold text-[10px]"
                    >
                      {resolution} 60fps
                    </button>
                    <button
                      onClick={() => setAspectRatio(aspectRatio === "16:9" ? "9:16" : aspectRatio === "9:16" ? "1:1" : "16:9")}
                      className="px-2 py-0.5 rounded-sf-sm bg-sf-surface border border-sf-border text-sf-text-muted text-[10px]"
                    >
                      {aspectRatio}
                    </button>
                  </div>
                </div>

                {/* Animated Character Graphic */}
                <div className="my-auto py-8 text-center select-none">
                  <div className="text-7xl sm:text-8xl filter drop-shadow-md">
                    🦊
                  </div>
                  <div className="mt-3 text-xs font-sf-mono text-sf-brand font-semibold">
                    Character: &quot;Sam the Fox&quot; · Style: {STYLE_PRESETS.find((s) => s.id === selectedStyle)?.label}
                  </div>
                  <div className="mt-1 text-xs text-sf-text-muted">
                    {currentLang.flag} &quot;{currentLang.sample}&quot;
                  </div>
                </div>

                {/* Progress / Status Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-sf-mono text-sf-text-muted">
                    <span>Scene {currentScene.num}: {currentScene.title}</span>
                    <span>{renderProgress}% Rendered</span>
                  </div>
                  <div className="h-1.5 w-full rounded-sf-pill bg-sf-border overflow-hidden">
                    <div
                      className="h-full bg-sf-brand transition-all duration-300"
                      style={{ width: `${renderProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Right: Scene Parameters & Director Controls */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-sf-mono font-bold text-sf-brand">
                      SCENE SEQUENCE
                    </span>
                    <span className="text-xs font-sf-mono text-sf-text-subtle">
                      {currentScene.duration}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold font-sf-heading text-sf-text">
                    {currentScene.title}
                  </h3>
                  <p className="text-xs text-sf-text-muted mt-1.5 leading-relaxed">
                    {currentScene.previewText}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-sf-mono">
                    <div className="p-2.5 rounded-sf-md border border-sf-border bg-sf-bg-subtle">
                      <span className="text-sf-text-subtle block text-[10px]">Camera Rig</span>
                      <span className="font-semibold text-sf-text">{currentScene.camera}</span>
                    </div>
                    <div className="p-2.5 rounded-sf-md border border-sf-border bg-sf-bg-subtle">
                      <span className="text-sf-text-subtle block text-[10px]">Lighting Rig</span>
                      <span className="font-semibold text-sf-text">{currentScene.lighting}</span>
                    </div>
                  </div>
                </div>

                {/* Timeline Buttons */}
                <div className="space-y-2">
                  <span className="text-xs font-sf-mono font-bold text-sf-text-muted block">
                    Jump to Beat:
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {STUDIO_SCENES.map((scene, idx) => (
                      <button
                        key={scene.num}
                        onClick={() => setActiveSceneIndex(idx)}
                        className={`p-2 rounded-sf-md border text-center transition-all cursor-pointer ${
                          activeSceneIndex === idx
                            ? "border-sf-brand bg-sf-brand-subtle text-sf-brand font-bold"
                            : "border-sf-border bg-sf-surface text-sf-text-muted hover:text-sf-text"
                        }`}
                      >
                        <span className="block text-xs font-sf-mono font-bold">Beat {scene.num}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prompt Input & Action */}
                <div className="space-y-2 pt-2 border-t border-sf-border">
                  <textarea
                    aria-label="Scene prompt script"
                    rows={2}
                    value={promptText}
                    onChange={(e) => setPromptText(e.target.value)}
                    className="w-full p-2.5 rounded-sf-md border border-sf-border bg-sf-surface text-sf-text text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-sf-focus-ring resize-none font-sf-mono"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSimulateGeneration}
                      disabled={isGenerating}
                      className="flex-1 py-2.5 px-4 rounded-sf-md bg-sf-brand hover:bg-sf-brand-hover text-sf-text-on-brand font-bold text-xs shadow-sf-sm transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isGenerating ? "Rendering Episode..." : "⚡ Render Next Beat"}
                    </button>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="py-2.5 px-4 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-bold text-xs transition-all cursor-pointer"
                    >
                      {isPlaying ? "Pause ⏸" : "Play ▶"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── ENTERPRISE ARCHITECTURE FEATURES ── */}
      <section id="features" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
            Engine Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
            Engineered For High-Velocity Production
          </h2>
          <p className="text-sm sm:text-base text-sf-text-muted">
            The only animation system built from the ground up to eliminate facial drift and automate multi-channel broadcasting.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ENTERPRISE_FEATURES.map((feat) => (
            <div
              key={feat.title}
              className="p-6 rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-sm hover:shadow-sf-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl">{feat.icon}</span>
                  <span className="text-[10px] font-sf-mono font-bold px-2 py-0.5 rounded-sf-pill bg-sf-brand-subtle text-sf-brand border border-sf-brand/20">
                    {feat.tag}
                  </span>
                </div>
                <h3 className="text-lg font-bold font-sf-heading text-sf-text mb-2">
                  {feat.title}
                </h3>
                <p className="text-xs text-sf-text-muted leading-relaxed">
                  {feat.desc}
                </p>
              </div>

              <div className="mt-6 pt-3 border-t border-sf-border text-xs font-sf-mono text-sf-brand font-semibold">
                ● {feat.metric}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── COMPARISON MATRIX ── */}
      <section id="comparison" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 border-t border-sf-border bg-sf-bg-subtle">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
              Honest Comparison
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
              Why Creators Choose Sameface
            </h2>
            <p className="text-sm text-sf-text-muted">
              Compare Sameface against generic video AI tools and traditional manual animation.
            </p>
          </div>

          <div className="rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-md overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-sf-border bg-sf-surface-sunken text-sf-text font-bold">
                  <th className="p-4 sm:p-5">Feature</th>
                  <th className="p-4 sm:p-5 text-sf-brand font-extrabold bg-sf-brand-subtle">Sameface AI Studio</th>
                  <th className="p-4 sm:p-5 text-sf-text-muted">Generic AI Models</th>
                  <th className="p-4 sm:p-5 text-sf-text-muted">Traditional Studio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sf-border font-medium">
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr key={idx} className="hover:bg-sf-bg-subtle/50 transition-colors">
                    <td className="p-4 sm:p-5 font-bold text-sf-text">{row.feature}</td>
                    <td className="p-4 sm:p-5 font-bold text-sf-brand bg-sf-brand-subtle/40">{row.sameface}</td>
                    <td className="p-4 sm:p-5 text-sf-text-muted">{row.standardAi}</td>
                    <td className="p-4 sm:p-5 text-sf-text-muted">{row.traditional}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── GLOBAL CREATOR STORIES ── */}
      <section id="stories" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
            Global Production Stories
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
            Trusted by Creators Across 94+ Countries
          </h2>
          <p className="text-sm text-sf-text-muted">
            From solo YouTube Shorts animators to enterprise localization departments.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GLOBAL_TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="p-6 sm:p-8 rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-sm flex flex-col justify-between"
            >
              <p className="text-sm sm:text-base text-sf-text leading-relaxed italic mb-6">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-sf-border">
                <div>
                  <div className="font-bold font-sf-heading text-sf-text text-sm">
                    {t.flag} {t.name}
                  </div>
                  <div className="text-xs text-sf-text-muted">{t.role} · {t.location}</div>
                </div>
                <span className="text-xs font-sf-mono font-bold px-2.5 py-1 rounded-sf-pill bg-sf-brand-subtle text-sf-brand border border-sf-brand/20">
                  {t.stat}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRICING SECTION ── */}
      <section id="pricing" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 border-t border-sf-border bg-sf-bg-subtle">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
              Creator Plans
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
              Transparent Pricing. Cancel Anytime.
            </h2>
            <p className="text-sm text-sf-text-muted">
              Start with free generations upon sign up. Upgrade when you need uncompressed 4K and auto-publishing.
            </p>

            {/* Monthly / Annual Toggle */}
            <div className="inline-flex items-center gap-3 p-1 rounded-sf-pill border border-sf-border bg-sf-surface mt-6 text-xs font-semibold">
              <button
                onClick={() => setAnnualBilling(false)}
                className={`px-3 py-1 rounded-sf-pill transition-colors ${
                  !annualBilling ? "bg-sf-brand text-sf-text-on-brand shadow-sf-sm" : "text-sf-text-muted hover:text-sf-text"
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setAnnualBilling(true)}
                className={`px-3 py-1 rounded-sf-pill transition-colors ${
                  annualBilling ? "bg-sf-brand text-sf-text-on-brand shadow-sf-sm" : "text-sf-text-muted hover:text-sf-text"
                }`}
              >
                Annual <span className="text-sf-accent font-bold">(Save 20%)</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Starter Plan */}
            <div className="p-8 rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold font-sf-heading text-sf-text">Free Starter</h3>
                <p className="text-xs text-sf-text-muted mt-1 mb-6">Perfect for testing consistency and pilot episodes.</p>
                <div className="text-3xl font-extrabold font-sf-heading text-sf-text mb-6">
                  $0 <span className="text-xs font-normal text-sf-text-muted">/ forever</span>
                </div>
                <ul className="space-y-3 text-xs text-sf-text-muted">
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> 50 Free video generation credits</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> 1 Character DNA Lock slot</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> 1080p Export with watermark</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> Community Discord support</li>
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-8 block text-center py-2.5 px-4 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-bold text-xs shadow-sf-sm transition-all"
              >
                Claim Free Generations
              </Link>
            </div>

            {/* Creator Pro (Highlighted) */}
            <div className="p-8 rounded-sf-xl border-2 border-sf-brand bg-sf-surface shadow-sf-lg flex flex-col justify-between relative -translate-y-1">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-sf-pill bg-sf-brand text-sf-text-on-brand text-[10px] font-bold font-sf-mono uppercase tracking-wider">
                Most Popular
              </div>
              <div>
                <h3 className="text-lg font-bold font-sf-heading text-sf-text">Creator Pro</h3>
                <p className="text-xs text-sf-text-muted mt-1 mb-6">For active YouTubers, Reels creators & studios.</p>
                <div className="text-3xl font-extrabold font-sf-heading text-sf-text mb-6">
                  {annualBilling ? "$29" : "$39"}{" "}
                  <span className="text-xs font-normal text-sf-text-muted">/ month</span>
                </div>
                <ul className="space-y-3 text-xs text-sf-text">
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> 1,200 High-speed credits monthly</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> Unlimited Character DNA Slots</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> 4K 60fps Uncompressed Exports</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> 120+ Global Language Lip-Sync</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> 1-Click Multi-Channel Auto-Publish</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> 100% Commercial IP Rights (No Watermark)</li>
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-8 block text-center py-3 px-4 rounded-sf-md bg-sf-brand hover:bg-sf-brand-hover text-sf-text-on-brand font-bold text-xs shadow-sf-md transition-all"
              >
                Upgrade to Pro
              </Link>
            </div>

            {/* Enterprise Studio */}
            <div className="p-8 rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold font-sf-heading text-sf-text">Studio Enterprise</h3>
                <p className="text-xs text-sf-text-muted mt-1 mb-6">For media agencies, TV networks & gaming brands.</p>
                <div className="text-3xl font-extrabold font-sf-heading text-sf-text mb-6">
                  Custom <span className="text-xs font-normal text-sf-text-muted">/ volume</span>
                </div>
                <ul className="space-y-3 text-xs text-sf-text-muted">
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> Dedicated GPU rendering clusters</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> Custom style LoRA training</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> High-throughput REST & WebSocket APIs</li>
                  <li className="flex items-center gap-2"><span className="text-sf-success font-bold">✓</span> Dedicated Slack channel & 24/7 SLA</li>
                </ul>
              </div>
              <a
                href="mailto:enterprise@sameface.in"
                className="mt-8 block text-center py-2.5 px-4 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-bold text-xs shadow-sf-sm transition-all"
              >
                Contact Enterprise
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ ACCORDION ── */}
      <section id="faq" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold font-sf-heading text-sf-text tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-sf-text-muted mt-2">
            Everything you need to know about character consistency, languages, and rights.
          </p>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => (
            <div
              key={idx}
              className="rounded-sf-lg border border-sf-border bg-sf-surface px-5 transition-colors"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full py-4 text-left flex items-center justify-between gap-4 font-semibold text-sf-text hover:text-sf-brand transition-colors cursor-pointer text-sm"
              >
                <span>{item.q}</span>
                <span className="text-sf-text-muted text-base font-bold">
                  {openFaq === idx ? "−" : "+"}
                </span>
              </button>
              {openFaq === idx && (
                <div className="pb-4 text-xs text-sf-text-muted leading-relaxed border-t border-sf-border pt-3">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
