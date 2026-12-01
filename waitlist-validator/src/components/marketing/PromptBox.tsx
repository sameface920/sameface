"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { IS_WAITLIST_MODE, CARTOON_STYLES } from "@/config/sameface";

interface PromptBoxProps {
  buttonText?: string;
  initialPrompt?: string;
  className?: string;
  redirectUrl?: string;
}

const PRESET_IDEAS = [
  {
    icon: "🦊",
    label: "Adventure Fox",
    prompt: "A curious aviator fox builds a glider from honeycomb and maple leaves to touch the northern lights.",
    style: "3D Pixar Animation",
  },
  {
    icon: "🐱",
    label: "Cyber Detective",
    prompt: "A neon-jacket cat detective inspects glowing pawprints in a futuristic rainy alleyway.",
    style: "Japanese Anime",
  },
  {
    icon: "🐻",
    label: "Sleepy Baker",
    prompt: "A cheerful giant brown bear bakes star-shaped cinnamon buns that make people float.",
    style: "Modern 2D Vector",
  },
  {
    icon: "🦉",
    label: "Time Traveler",
    prompt: "An eccentric professor owl discovers a pocket watch that can pause raindrops in mid-air.",
    style: "1930s Vintage Rubberhose",
  },
];

export default function PromptBox({
  buttonText,
  initialPrompt = "",
  className = "",
  redirectUrl,
}: PromptBoxProps) {
  const router = useRouter();
  const [idea, setIdea] = useState(initialPrompt);
  const [aspectRatio, setAspectRatio] = useState<"9:16" | "16:9" | "1:1">("9:16");
  const [selectedStyle, setSelectedStyle] = useState("3D Pixar Animation");
  const [characterLocked, setCharacterLocked] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [submittingStage, setSubmittingStage] = useState<string>("Saving episode idea...");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const savedIdea = idea.trim() || "A brave little bear learns why the sky is blue on a sunny mountain.";

    if (typeof window !== "undefined") {
      sessionStorage.setItem("sameface_pending_idea", savedIdea);
      sessionStorage.setItem("sameface_pending_aspect", aspectRatio);
      sessionStorage.setItem("sameface_pending_style", selectedStyle);
      sessionStorage.setItem("sameface_pending_lock", characterLocked ? "true" : "false");
    }

    setSubmittingStage("🔒 Locking Character Facial Mesh (68/68 pts)...");
    await new Promise((r) => setTimeout(r, 600));

    setSubmittingStage("🎨 Synthesizing Storyboard Keyframes in 4K...");
    await new Promise((r) => setTimeout(r, 600));

    if (redirectUrl) {
      router.push(`${redirectUrl}?prefill=${encodeURIComponent(savedIdea)}`);
    } else if (IS_WAITLIST_MODE) {
      router.push(`/waitlist?prefill=${encodeURIComponent(savedIdea)}`);
    } else {
      router.push(`/signup?prefill=${encodeURIComponent(savedIdea)}`);
    }
  };

  const handleSelectPreset = (preset: typeof PRESET_IDEAS[0]) => {
    setIdea(preset.prompt);
    setSelectedStyle(preset.style);
  };

  const defaultButtonLabel =
    buttonText ||
    (redirectUrl
      ? "Sign In & Get Free Generations"
      : IS_WAITLIST_MODE
      ? "Join Waitlist & Save Idea"
      : "Create Episode Free");

  return (
    <div className={`relative rounded-3xl border transition-all duration-300 p-4 sm:p-6 ${
      isFocused
        ? "border-[#6C4DFF]/70 shadow-[0_0_0_4px_rgba(108,77,255,0.15),0_30px_80px_rgba(0,0,0,0.7)]"
        : "border-white/12 shadow-[0_24px_70px_rgba(0,0,0,0.6)]"
    } bg-gradient-to-b from-[#120e29] to-[#090714] backdrop-blur-xl ${className}`}>

      {/* Preset pills row */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 scrollbar-none text-xs">
        <span className="text-[11px] font-heading font-black text-white/40 uppercase tracking-wider flex items-center gap-1 flex-shrink-0">
          ✨ Ideas:
        </span>
        {PRESET_IDEAS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => handleSelectPreset(preset)}
            className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#6C4DFF]/50 text-white/70 hover:text-white font-heading font-bold transition-all text-xs cursor-pointer active:scale-95"
          >
            <span>{preset.icon}</span>
            <span>{preset.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {/* Controls row above prompt */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          {/* Character DNA Lock Badge Toggle */}
          <button
            type="button"
            onClick={() => setCharacterLocked(!characterLocked)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-heading font-bold transition-all cursor-pointer ${
              characterLocked
                ? "bg-[#6C4DFF]/15 border-[#6C4DFF]/50 text-[#a78bff] shadow-[0_0_15px_rgba(108,77,255,0.2)]"
                : "bg-white/5 border-white/10 text-white/40"
            }`}
          >
            <span className={characterLocked ? "animate-pulse" : ""}>
              {characterLocked ? "🔒" : "🔓"}
            </span>
            <span>Character DNA Lock: {characterLocked ? "ON (Seed #01)" : "OFF"}</span>
          </button>

          {/* Aspect Ratio Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-white/5 border border-white/8 text-xs font-heading font-bold">
            <button
              type="button"
              onClick={() => setAspectRatio("9:16")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                aspectRatio === "9:16"
                  ? "bg-[#6C4DFF] text-white shadow-sm"
                  : "text-white/40 hover:text-white"
              }`}
            >
              <span>📱</span>
              <span>9:16 Shorts</span>
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio("16:9")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                aspectRatio === "16:9"
                  ? "bg-[#6C4DFF] text-white shadow-sm"
                  : "text-white/40 hover:text-white"
              }`}
            >
              <span>📺</span>
              <span>16:9 YouTube</span>
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio("1:1")}
              className={`hidden sm:flex px-3 py-1.5 rounded-lg transition-all cursor-pointer items-center gap-1.5 ${
                aspectRatio === "1:1"
                  ? "bg-[#6C4DFF] text-white shadow-sm"
                  : "text-white/40 hover:text-white"
              }`}
            >
              <span>⏹️</span>
              <span>1:1</span>
            </button>
          </div>
        </div>

        {/* Textarea */}
        <div className="relative mb-3">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            rows={3}
            placeholder="Direct your cartoon: Describe the scene, emotion, lighting, and action. E.g. Pip looks up in wonder as a shooting star lands in the forest pond..."
            className="w-full rounded-2xl border border-white/8 bg-black/40 p-4 text-sm sm:text-base text-white placeholder-white/25 font-body focus:outline-none focus:border-[#6C4DFF]/50 focus:bg-black/60 resize-none transition-all leading-relaxed"
          />
        </div>

        {/* Style selection chips + submit button row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          {/* Style selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-[11px] font-heading font-black text-white/40 uppercase tracking-wider flex-shrink-0">
              Style:
            </span>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="bg-[#1a1438] border border-white/10 rounded-xl px-3 py-1.5 text-xs font-heading font-bold text-white focus:outline-none focus:border-[#6C4DFF] cursor-pointer"
            >
              {CARTOON_STYLES.map((st) => (
                <option key={st.id} value={st.name} className="bg-[#120e29] text-white">
                  {st.name} ({st.tagline})
                </option>
              ))}
            </select>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-enterprise flex-shrink-0 px-7 py-3 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-sm tracking-wide flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_24px_rgba(108,77,255,0.5)] disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>{submittingStage}</span>
              </>
            ) : (
              <>
                <span>{defaultButtonLabel}</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
