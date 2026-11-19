"use client";

import Link from "next/link";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import PromptBox from "@/components/marketing/PromptBox";
import DemoReel from "@/components/marketing/DemoReel";
import CastSection from "@/components/marketing/CastSection";
import FeatureCards from "@/components/marketing/FeatureCards";
import HowItWorksSteps from "@/components/marketing/HowItWorksSteps";
import UseCasesSection from "@/components/marketing/UseCasesSection";
import StyleGallery from "@/components/marketing/StyleGallery";
import ComparisonTable from "@/components/marketing/ComparisonTable";
import PricingSection from "@/components/marketing/PricingSection";
import FaqAccordion from "@/components/marketing/FaqAccordion";
import { SAMEFACE_BRAND, TRUST_CHIPS, FAQ_ITEMS } from "@/config/sameface";

const SOCIAL_PROOF = [
  { value: "100K+", label: "Active Creators" },
  { value: "500K+", label: "Free Generations Rendered" },
  { value: "6", label: "Cartoon styles" },
  { value: "120+", label: "Languages supported" },
];

const LIVE_FAQ_ITEMS = FAQ_ITEMS.map((item) => {
  if (item.q.includes("Waitlist") || item.q.includes("Launch Mode")) {
    return {
      q: "How do free generations work when I sign in?",
      a: "When you sign in or create an account, you receive 50 complimentary credits instantly. You can immediately create character seeds, direct 4-scene cartoon sequences, and test phoneme lip-sync without paying anything upfront.",
    };
  }
  return item;
});

export default function MainProductHomepage() {
  return (
    <div className="min-h-screen bg-[#080612] text-white transition-colors selection:bg-[#6C4DFF]/50 selection:text-white">

      {/* STICKY NAV */}
      <SiteHeader forceLiveMode={true} />

      {/* ════════════════════════════════════════
          HERO SECTION — Cinematic, full-bleed
          ════════════════════════════════════════ */}
      <section id="studio" className="relative min-h-[92vh] flex flex-col items-center justify-center overflow-hidden pt-20 pb-28 px-4 sm:px-6 lg:px-8">

        {/* Background: layered radial glows */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Deep violet glow at top center */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[600px] rounded-full bg-[#6C4DFF] opacity-[0.18] blur-[120px]" />
          {/* Pink accent bottom left */}
          <div className="absolute bottom-0 left-0 w-[500px] h-[400px] rounded-full bg-[#FF5C93] opacity-[0.1] blur-[100px]" />
          {/* Yellow accent bottom right */}
          <div className="absolute bottom-10 right-0 w-[500px] h-[400px] rounded-full bg-[#FFC83D] opacity-[0.08] blur-[100px]" />
          {/* Dot grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage: "radial-gradient(rgba(108,77,255,0.6) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          {/* Scanlines for depth */}
          <div
            className="absolute inset-0 opacity-[0.015]"
            style={{
              backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.4) 2px, rgba(255,255,255,0.4) 4px)",
            }}
          />
        </div>

        {/* Floating orbital decorations */}
        <div className="absolute top-[20%] left-[8%] w-3 h-3 rounded-full bg-[#FFC83D] animate-float glow-yellow opacity-70 hidden lg:block" style={{ animationDelay: "0s" }} />
        <div className="absolute top-[35%] right-[10%] w-2 h-2 rounded-full bg-[#FF5C93] animate-float glow-pink opacity-60 hidden lg:block" style={{ animationDelay: "1s" }} />
        <div className="absolute top-[60%] left-[12%] w-4 h-4 rounded-full bg-[#6C4DFF] animate-float-slow opacity-50 hidden lg:block" style={{ animationDelay: "2s" }} />
        <div className="absolute top-[15%] right-[18%] w-2 h-2 rounded-full bg-white animate-float opacity-30 hidden lg:block" style={{ animationDelay: "0.5s" }} />

        {/* Content */}
        <div className="relative z-10 max-w-6xl mx-auto text-center">

          {/* Announcement pill */}
          <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full glass border border-[#6C4DFF]/30 text-xs font-heading font-bold tracking-wider mb-8 animate-slide-up" style={{ animationDelay: "0ms" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5C93] animate-ping-slow" />
            <span className="text-[#FFC83D]">Frontier AI Cartoon Studio</span>
            <span className="w-px h-3 bg-white/20" />
            <span className="text-white/80">Sign In &amp; Get Free Generations</span>
          </div>

          {/* Main headline */}
          <h1
            className="text-5xl sm:text-7xl lg:text-8xl font-black font-heading leading-[1.0] tracking-tight mb-6 animate-slide-up"
            style={{ animationDelay: "80ms" }}
          >
            <span className="text-white">Make a cartoon series.</span>
            <br />
            <span className="shimmer-text">Keep the same face</span>
            <br />
            <span className="text-white">every episode.</span>
          </h1>

          {/* Sub-headline */}
          <p
            className="text-lg sm:text-2xl text-white/60 font-body max-w-3xl mx-auto mb-8 leading-relaxed animate-slide-up"
            style={{ animationDelay: "150ms" }}
          >
            Design your cartoon character once. Our AI locks their face, style, and voice
            across every scene and episode — without hiring an animator.
          </p>

          {/* DUAL CTA ERGONOMICS */}
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4 animate-slide-up"
            style={{ animationDelay: "180ms" }}
          >
            <Link
              href="/signup"
              className="btn-enterprise w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-base shadow-[0_0_30px_rgba(108,77,255,0.5)] flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span>Sign In &amp; Get Free Generations 🚀</span>
            </Link>

            <Link
              href="/login"
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 hover:border-[#6C4DFF]/40 text-white font-heading font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
              </svg>
              <span>Sign In to Studio</span>
            </Link>

            <a
              href="#demo"
              className="w-full sm:w-auto px-5 py-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/8 text-white/70 hover:text-white font-heading font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span className="text-[#FFC83D]">▶</span>
              <span>Watch 30s Demo</span>
            </a>
          </div>

          <div className="flex items-center justify-center gap-3 text-xs text-white/45 font-body mb-8 animate-slide-up" style={{ animationDelay: "200ms" }}>
            <span className="flex items-center gap-1"><span className="text-[#FFC83D]">⚡</span> 50 Free generation credits on sign in</span>
            <span>•</span>
            <span className="flex items-center gap-1"><span className="text-emerald-400">✓</span> No credit card required</span>
          </div>

          {/* PROMPT BOX */}
          <div className="max-w-3xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "220ms" }}>
            <PromptBox
              initialPrompt="A curious little fox builds a hot air balloon to explore what is above the clouds..."
              buttonText="Sign In & Get Free Generations 🚀"
              redirectUrl="/signup"
            />
          </div>

          {/* Frictionless proof chips */}
          <div
            className="flex flex-wrap items-center justify-center gap-3 mb-16 animate-slide-up"
            style={{ animationDelay: "260ms" }}
          >
            {TRUST_CHIPS.map((chip) => (
              <div
                key={chip.text}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 text-xs font-heading font-bold text-white/80 hover:border-[#6C4DFF]/50 transition-colors"
              >
                <span>{chip.icon}</span>
                <span>{chip.text}</span>
              </div>
            ))}
          </div>

          {/* Social proof numbers */}
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto animate-slide-up"
            style={{ animationDelay: "320ms" }}
          >
            {SOCIAL_PROOF.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-1 p-4 rounded-2xl glass border border-white/8 hover:border-[#6C4DFF]/30 transition-all hover:-translate-y-0.5"
              >
                <span className="text-2xl sm:text-3xl font-black font-heading gradient-text-violet">{stat.value}</span>
                <span className="text-xs text-white/50 font-body text-center">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade-out */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#080612] to-transparent pointer-events-none" />
      </section>

      {/* ════════════════════════════════════════
          DEMO REEL
          ════════════════════════════════════════ */}
      <section id="demo" className="py-16 px-4 sm:px-6 lg:px-8">
        <DemoReel />
      </section>

      {/* ════════════════════════════════════════
          CAST / CHARACTER LOCK
          ════════════════════════════════════════ */}
      <CastSection />

      {/* ════════════════════════════════════════
          FEATURE CARDS
          ════════════════════════════════════════ */}
      <FeatureCards />

      {/* ════════════════════════════════════════
          HOW IT WORKS
          ════════════════════════════════════════ */}
      <HowItWorksSteps />

      {/* ════════════════════════════════════════
          USE CASES
          ════════════════════════════════════════ */}
      <UseCasesSection />

      {/* ════════════════════════════════════════
          STYLE GALLERY
          ════════════════════════════════════════ */}
      <StyleGallery />

      {/* ════════════════════════════════════════
          COMPARISON TABLE
          ════════════════════════════════════════ */}
      <ComparisonTable />

      {/* ════════════════════════════════════════
          PRICING
          ════════════════════════════════════════ */}
      <PricingSection showFullDetails={false} forceLiveMode={true} />

      {/* ════════════════════════════════════════
          FAQ
          ════════════════════════════════════════ */}
      <FaqAccordion items={LIVE_FAQ_ITEMS} />

      {/* ════════════════════════════════════════
          FINAL CTA SECTION
          ════════════════════════════════════════ */}
      <section className="py-32 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-[#6C4DFF]/20 via-transparent to-[#FF5C93]/10" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full bg-[#6C4DFF] opacity-20 blur-[100px]" />
          <div
            className="absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: "radial-gradient(rgba(108,77,255,0.5) 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full glass border border-[#FFC83D]/30 text-xs font-heading font-bold text-[#FFC83D] mb-8">
            🚀 Ready To Animate?
          </div>

          <h2 className="text-4xl sm:text-6xl font-black font-heading leading-tight mb-6">
            <span className="text-white">Bring Your Cartoon Character</span>
            <br />
            <span className="gradient-text-violet">To Life Today</span>
          </h2>
          <p className="text-base sm:text-lg font-body text-white/60 mb-8 max-w-2xl mx-auto leading-relaxed">
            Sign in now to claim your 50 free credits and direct your character across multiple scenes with 100% facial consistency.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
            <Link
              href="/signup"
              className="btn-enterprise w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#6C4DFF] via-[#7d5dfc] to-[#FF5C93] hover:brightness-110 text-white font-heading font-black text-base shadow-[0_0_30px_rgba(108,77,255,0.5)] flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span>Sign In &amp; Get Free Generations 🚀</span>
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 hover:border-[#6C4DFF]/40 text-white font-heading font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <span>Already have an account? Sign In</span>
            </Link>
          </div>

          <div className="max-w-2xl mx-auto text-left mb-8">
            <PromptBox
              initialPrompt="A young detective cat solves mysteries in a vintage jazz city..."
              buttonText="Sign In & Get Free Generations 🚀"
              redirectUrl="/signup"
            />
          </div>

          <p className="text-xs text-white/40 font-body">
            No credit card required · 50 Free generations included on sign in · Cancel anytime
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <SiteFooter forceLiveMode={true} />
    </div>
  );
}
