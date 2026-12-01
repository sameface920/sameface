import type { Metadata } from "next";
import Link from "next/link";

const BASE_URL = "https://sameface.in";
const PAGE_URL = `${BASE_URL}/video-maker-ai`;

export const metadata: Metadata = {
  title: "AI Video Maker — Create Professional Videos from Text Free",
  description: "SameFace AI: The #1 AI video maker for creators & businesses. Text-to-video with character consistency, 100+ languages, 1-click multi-platform publishing. Free pilot available.",
  keywords: [
    "AI video maker",
    "AI video maker free",
    "video maker AI",
    "artificial intelligence video maker",
    "AI video creator",
    "make videos with AI",
    "AI video production",
    "automated video maker",
    "best AI video maker 2026",
    "AI video generator free",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "AI Video Maker — SameFace AI",
    description: "Turn text into professional videos in minutes. Character consistency, 100+ languages, auto-publish to YouTube, TikTok, Instagram. Free to start.",
    type: "website",
    url: PAGE_URL,
    siteName: "SameFace AI",
    images: [{ url: "/og-video-maker-ai.png", width: 1200, height: 630, alt: "SameFace AI Video Maker" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@samefaceai",
    creator: "@samefaceai",
    title: "AI Video Maker — SameFace AI",
    description: "The only AI video maker with character DNA lock. Try free.",
    images: ["/og-video-maker-ai.png"],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the best free AI video maker?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI offers the best free tier: 3 episodes/month at 720p with full character consistency, 100+ languages, and multi-platform publishing. No watermark, full commercial rights.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI make videos from text?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace AI transforms text scripts into complete animated videos with consistent characters, lip-synced dialogue, backgrounds, voiceovers, and music — all in under 15 minutes.",
      },
    },
    {
      "@type": "Question",
      name: "Does the AI video maker support multiple languages?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI supports 100+ languages with native phoneme lip-sync including English, Spanish, Hindi, Mandarin, Arabic, Portuguese, French, German, Japanese, Korean, and 14+ Indian regional languages.",
      },
    },
    {
      "@type": "Question",
      name: "Can I publish directly to social media from the AI video maker?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. One-click auto-publishing to YouTube (Shorts + long-form), Instagram Reels, TikTok, Facebook, LinkedIn, and X. Auto-formats aspect ratios, generates SEO titles, tags, and thumbnails.",
      },
    },
    {
      "@type": "Question",
      name: "Is there a limit on video length?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace supports videos from 15 seconds (Shorts/Reels) up to 15+ minutes (long-form YouTube). Render time stays under 5 minutes regardless of length thanks to priority GPU queue.",
      },
    },
    {
      "@type": "Question",
      name: "Do I need video editing skills?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Zero editing skills needed. SameFace handles character animation, lip-sync, camera angles, transitions, captions, and publishing automatically. You provide the script; we handle production.",
      },
    },
  ],
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SameFace AI Video Maker",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Cloud",
  description: "AI video maker with character consistency, 100+ language lip-sync, and 1-click multi-platform publishing.",
  url: PAGE_URL,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    description: "Free pilot: 3 videos/month. Pro: $29/mo for 25 videos + auto-publish.",
  },
  creator: { "@type": "Organization", name: "SameFace AI Studio", url: BASE_URL },
  aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "2,678" },
  featureList: [
    "Text-to-video with character DNA lock",
    "100+ languages with native lip-sync",
    "1-click publish to 6 platforms",
    "Sub-5-minute render times",
    "4K Ultra-HD export",
    "Full commercial rights",
  ],
};

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Make Videos with AI Video Maker",
  description: "Create professional videos from text in 4 steps using SameFace AI.",
  totalTime: "PT10M",
  estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
  step: [
    { "@type": "HowToStep", position: 1, name: "Describe Your Character", text: "Prompt or upload a sketch. We lock facial geometry, colors, style forever.", url: `${PAGE_URL}#step-1` },
    { "@type": "HowToStep", position: 2, name: "Input Your Script", text: "Paste text or use AI to generate scenes with cameras, emotions, dialogue.", url: `${PAGE_URL}#step-2` },
    { "@type": "HowToStep", position: 3, name: "Select Voice & Language", text: "100+ voices, 100+ languages, voice cloning, native phoneme lip-sync.", url: `${PAGE_URL}#step-3` },
    { "@type": "HowToStep", position: 4, name: "Generate & Auto-Publish", text: "4K video in <5 min. One-click to YouTube, TikTok, Instagram, Facebook, LinkedIn, X.", url: `${PAGE_URL}#step-4` },
  ],
};

export default function VideoMakerAIPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />

      <main className="min-h-screen bg-gradient-to-b from-[#0a0a0f] via-[#0d0920] to-[#080612] text-white">
        {/* Hero */}
        <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-sm font-semibold mb-6">
                <span>🎥</span> 2,678+ creators rate us 4.9/5 — Best AI Video Maker 2026
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6">
                AI Video Maker That<br /><span className="gradient-text-blue">Thinks Like a Director</span>
              </h1>
              <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed mb-10">
                Text in. Broadcast-quality video out. Consistent characters, 100+ languages, 1-click publish to every platform. Free to start.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-lg shadow-[0_0_30px_rgba(59,130,246,0.4)] transition-all hover:scale-105"
                >
                  Make Free Video →
                </Link>
                <Link
                  href="#features"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-lg border border-white/10 transition-all"
                >
                  See How It Works →
                </Link>
              </div>
            </div>

            {/* Demo */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/30 shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
              <div className="aspect-video relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-cyan-500/10" />
                <div className="relative z-10 flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/20">
                      <svg className="w-12 h-12 text-blue-400 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Watch: Text to Video in 90 Seconds</h3>
                    <p className="text-white/60">Script → Character → Voice → Published</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Why Creators Choose SameFace</h2>
              <p className="text-white/60 max-w-2xl mx-auto">The only AI video maker built for serial content, not one-off clips.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: "🧬", title: "Character DNA Lock", desc: "99.8% consistency across unlimited videos. Your character never morphs." },
                { icon: "🌍", title: "100+ Languages Native", desc: "Phoneme-level lip-sync for every major language. No robotic accents." },
                { icon: "⚡", title: "1-Click 6-Platform Publish", desc: "YouTube, TikTok, Instagram, Facebook, LinkedIn, X simultaneously." },
                { icon: "🎬", title: "AI Director Included", desc: "Auto camera angles, scene transitions, emotion beats, background art." },
                { icon: "📐", title: "Auto-Reframe Every Format", desc: "9:16, 16:9, 1:1 from one render. Character always centered." },
                { icon: "📅", title: "Autonomous Scheduler", desc: "Queue 30 videos. Set schedule. We render & publish on autopilot." },
              ].map((f, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/50 transition-all hover:-translate-y-1">
                  <div className="text-4xl mb-4">{f.icon}</div>
                  <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                  <p className="text-white/60">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Use Cases */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Every Video Use Case Covered</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { emoji: "📺", title: "YouTube Series", desc: "Episodic content with recurring characters that build loyal subscribers." },
                { emoji: "📱", title: "Shorts & Reels", desc: "Vertical viral clips optimized for algorithmic feeds." },
                { emoji: "🕵️", title: "Faceless Channels", desc: "Full monetization without ever showing your face." },
                { emoji: "🌍", title: "Global Localization", desc: "One video → 20 languages with native voices & lip-sync." },
                { emoji: "📚", title: "Courses & Education", desc: "Consistent instructor across 100+ lessons." },
                { emoji: "🛒", title: "Marketing & Ads", desc: "Brand mascot videos for campaigns, social, explainer content." },
                { emoji: "🎮", title: "Gaming & Commentary", desc: "Mascot reacts to trends, reviews games daily." },
                { emoji: "📰", title: "Automated News", desc: "Daily news shows in any language, published on autopilot." },
              ].map((uc, i) => (
                <Link key={i} href="/signup" className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-500/50 transition-all hover:-translate-y-1 group">
                  <div className="text-4xl mb-3">{uc.emoji}</div>
                  <h3 className="text-lg font-bold mb-2 group-hover:text-blue-300 transition-colors">{uc.title}</h3>
                  <p className="text-white/60 text-sm">{uc.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">SameFace vs Other AI Video Makers</h2>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="p-4 font-bold">Feature</th>
                    <th className="p-4 font-bold text-center">SameFace AI</th>
                    <th className="p-4 font-bold text-center">Runway</th>
                    <th className="p-4 font-bold text-center">Sora</th>
                    <th className="p-4 font-bold text-center">Pika</th>
                    <th className="p-4 font-bold text-center">Luma</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    ["Character Consistency", "99.8%", "~60%", "~65%", "~68%", "~55%"],
                    ["Languages", "100+", "English", "English", "English", "English"],
                    ["Native Lip-Sync", "✅ Phoneme", "Basic", "Basic", "Add-on", "❌"],
                    ["Auto-Publish", "✅ 6 platforms", "❌", "❌", "❌", "❌"],
                    ["Series Scheduling", "✅ Autonomous", "❌", "❌", "❌", "❌"],
                    ["Commercial Rights", "✅ Full", "✅", "✅", "✅", "✅"],
                    ["Free Tier", "3 videos/mo", "Limited", "Waitlist", "Limited", "Limited"],
                    ["Pro Price/Month", "$29", "$35", "N/A", "$35", "$30"],
                  ].map((row, i) => (
                    <tr key={i} className={i === 0 ? "bg-blue-500/10" : "hover:bg-white/3"}>
                      <td className="p-4 font-medium">{row[0]}</td>
                      {row.slice(1).map((cell, ci) => (
                        <td key={ci} className={`p-4 text-center ${ci === 0 ? "text-green-400 font-bold" : "text-white/70"}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Step by Step */}
        <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Text to Published Video in 4 Steps</h2>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: "1", title: "Character Design", desc: "Prompt or sketch. DNA locked in 30s.", time: "30 sec" },
                { step: "2", title: "Script Input", desc: "Paste text or AI-generate full storyboard.", time: "1 min" },
                { step: "3", title: "Voice & Language", desc: "100+ voices, 100+ languages, cloning.", time: "1 min" },
                { step: "4", title: "Render & Publish", desc: "4K <5 min. Auto-post 6 platforms.", time: "30 sec" },
              ].map((s, i) => (
                <div key={i} className="relative p-6 rounded-2xl bg-white/5 border border-white/10">
                  <div className="absolute -top-3 left-6 w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-black text-sm">
                    {s.step}
                  </div>
                  <div className="pt-8">
                    <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                    <p className="text-white/60 mb-4">{s.desc}</p>
                    <span className="text-xs text-blue-400 font-mono">⏱ {s.time}</span>
                  </div>
                  {i < 3 && (
                    <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Frequently Asked Questions</h2>
            </div>
            <div className="space-y-4">
              {faqJsonLd.mainEntity.map((faq, i) => (
                <details key={i} className="group p-6 rounded-xl bg-white/5 border border-white/10">
                  <summary className="flex items-center justify-between cursor-pointer list-none font-semibold text-lg">
                    {faq.name}
                    <svg className="w-5 h-5 text-white/50 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
                  </summary>
                  <div className="mt-4 text-white/70 leading-relaxed">{faq.acceptedAnswer.text}</div>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-blue-500/20 via-cyan-500/10 to-transparent border border-blue-500/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-cyan-500/5 opacity-50" />
              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl font-black mb-4">Make Your First AI Video Free</h2>
                <p className="text-white/70 mb-8 max-w-xl mx-auto">Free pilot: 3 videos/month, 720p. Founder Pass: 50% off lifetime + 1,000 free 4K credits. No credit card required.</p>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-lg shadow-[0_0_30px_rgba(59,130,246,0.4)] transition-all hover:scale-105"
                >
                  Create Free Video →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}