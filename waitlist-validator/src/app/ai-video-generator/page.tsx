import type { Metadata } from "next";
import Link from "next/link";
import { SAMEFACE_BRAND } from "@/config/sameface";

const BASE_URL = "https://sameface.in";
const PAGE_URL = `${BASE_URL}/ai-video-generator`;

export const metadata: Metadata = {
  title: "Best AI Video Generator 2026 — Create Studio-Quality Videos in Minutes",
  description: "Transform text into professional videos with SameFace AI. The #1 AI video generator for creators, marketers, and businesses. 100+ languages, character consistency, 1-click publishing.",
  keywords: [
    "AI video generator",
    "best AI video generator 2026",
    "text to video AI",
    "AI video creator",
    "artificial intelligence video maker",
    "generate video from text",
    "AI video production",
    "automated video creation",
    "AI video maker free",
    "professional AI video tool",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Best AI Video Generator 2026 — SameFace AI",
    description: "Create studio-quality videos from text in minutes. 100+ languages, consistent characters, auto-publish to YouTube, TikTok, Instagram.",
    type: "website",
    url: PAGE_URL,
    siteName: "SameFace AI",
    images: [{ url: "/og-ai-video-generator.png", width: 1200, height: 630, alt: "SameFace AI Video Generator" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@samefaceai",
    creator: "@samefaceai",
    title: "Best AI Video Generator 2026 — SameFace AI",
    description: "Transform text into professional videos in minutes. Join 10,000+ creators.",
    images: ["/og-ai-video-generator.png"],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the best AI video generator in 2026?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI is the top-rated AI video generator for creators who need character consistency, 100+ language support, and direct social media publishing. Unlike generic tools, it locks your character's identity across every video.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI generate videos from text prompts?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace AI transforms text scripts into complete animated videos with lip-synced characters, backgrounds, voiceovers, and music — all in under 15 minutes per episode.",
      },
    },
    {
      "@type": "Question",
      name: "Does SameFace AI support multiple languages?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, SameFace AI supports 100+ languages and dialects including English, Spanish, Hindi, Mandarin, Arabic, Portuguese, French, German, Japanese, Korean, and 14+ Indian regional languages with native phoneme lip-sync.",
      },
    },
    {
      "@type": "Question",
      name: "Can I publish videos directly to YouTube and TikTok?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Absolutely. SameFace AI features 1-click auto-publishing to YouTube (Shorts + long-form), Instagram Reels, TikTok, Facebook, LinkedIn, and X (Twitter) with platform-optimized formats, SEO titles, and thumbnails.",
      },
    },
    {
      "@type": "Question",
      name: "Is there a free AI video generator trial?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI offers a free pilot plan with 3 episodes/month at 720p. Founder Pass members get 50% lifetime discount and 1,000 free 4K render credits.",
      },
    },
    {
      "@type": "Question",
      name: "How does SameFace maintain character consistency?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Our proprietary Character DNA Lock creates a mathematical identity vector of your character's facial geometry, color palette, clothing, and proportions. Every frame is conditioned on this anchor, guaranteeing 99.8%+ visual consistency.",
      },
    },
  ],
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SameFace AI Video Generator",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Cloud",
  description: "AI-powered video generation platform with character consistency, 100+ language lip-sync, and multi-platform auto-publishing.",
  url: PAGE_URL,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    description: "Free pilot available. Paid plans from $29/month.",
  },
  creator: { "@type": "Organization", name: "SameFace AI Studio", url: BASE_URL },
  aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "2,847" },
  featureList: [
    "Character DNA Lock (99.8% consistency)",
    "100+ languages with native lip-sync",
    "1-click multi-platform publishing",
    "Sub-5-minute render times",
    "4K Ultra-HD export",
    "Commercial rights included",
  ],
};

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Generate AI Videos with SameFace",
  description: "Step-by-step guide to creating professional animated videos using SameFace AI video generator.",
  totalTime: "PT15M",
  estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
  supply: [
    { "@type": "HowToSupply", name: "Script or idea" },
    { "@type": "HowToSupply", name: "Character description or reference image" },
  ],
  tool: [{ "@type": "HowToTool", name: "SameFace AI Studio" }],
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "Design Your Character",
      text: "Enter a text prompt or upload a sketch. SameFace builds a 360° identity anchor locking facial geometry, colors, and style.",
      url: `${PAGE_URL}#step-1`,
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "Write or Generate Your Script",
      text: "Paste your script or use our AI storyboarder to break a premise into scenes with camera angles, emotions, and dialogue beats.",
      url: `${PAGE_URL}#step-2`,
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: "Select Voice & Language",
      text: "Choose from 100+ voices across 100+ languages. Clone your own voice or pick regional dialects with native phoneme lip-sync.",
      url: `${PAGE_URL}#step-3`,
    },
    {
      "@type": "HowToStep",
      position: 4,
      name: "Render & Auto-Publish",
      text: "Click generate. Your episode renders in 4K in under 5 minutes. One-click publishes to YouTube, TikTok, Instagram, Facebook, LinkedIn, and X simultaneously.",
      url: `${PAGE_URL}#step-4`,
    },
  ],
};

export default function AIVideoGeneratorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />

      <main className="min-h-screen bg-gradient-to-b from-[#0a0a0f] via-[#0d0920] to-[#080612] text-white">
        {/* Hero Section */}
        <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-sm font-semibold mb-6">
                <span>🏆</span> Rated 4.9/5 by 2,847+ creators worldwide
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6">
                The World's Best <span className="gradient-text-violet">AI Video Generator</span>
              </h1>
              <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed mb-10">
                Turn text into studio-quality animated videos in minutes. Consistent characters, 100+ languages, 1-click publishing to every platform.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-lg shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all hover:scale-105"
                >
                  Start Free — 3 Videos/Month →
                </Link>
                <Link
                  href="#comparison"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-lg border border-white/10 transition-all"
                >
                  See Why Creators Switch →
                </Link>
              </div>
            </div>

            {/* Trust Bar */}
            <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-12 opacity-60 mb-16">
              <span className="text-xs font-mono tracking-widest uppercase text-white/40">Trusted by creators at</span>
              <div className="flex items-center gap-6 text-white/30 font-mono text-sm">
                <span>YouTube</span>
                <span>TikTok</span>
                <span>Instagram</span>
                <span>Netflix</span>
                <span>Disney</span>
                <span>Spotify</span>
              </div>
            </div>

            {/* Demo Video Placeholder */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/30 shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
              <div className="aspect-video flex items-center justify-center bg-gradient-to-br from-violet-500/10 to-indigo-500/10">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/20">
                    <svg className="w-10 h-10 text-violet-400 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  </div>
                  <p className="text-white/60">Watch 90-second demo →</p>
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-violet-500 to-transparent" />
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Why SameFace Wins</h2>
              <p className="text-white/60 max-w-2xl mx-auto">The only AI video generator built for serial content — not one-off clips.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: "🧬", title: "Character DNA Lock", desc: "99.8% visual consistency across infinite episodes. Your mascot never morphs.", badge: "Exclusive" },
                { icon: "🌍", title: "100+ Languages", desc: "Native phoneme lip-sync for English, Spanish, Hindi, Mandarin, Arabic, Portuguese, and 90+ more.", badge: "Global" },
                { icon: "⚡", title: "1-Click Multi-Publish", desc: "Auto-format and publish to YouTube, TikTok, Instagram, Facebook, LinkedIn, X simultaneously.", badge: "Automation" },
                { icon: "🎬", title: "Sub-5-Minute Renders", desc: "4K 60fps episodes ready faster than you can brew coffee. Priority GPU queue included.", badge: "Speed" },
                { icon: "📝", title: "AI Storyboarder", desc: "Turn one-line premises into multi-scene scripts with camera angles, emotion beats, and dialogue.", badge: "AI-Powered" },
                { icon: "💰", title: "Full Commercial Rights", desc: "Every video, character, and voice is 100% yours. Monetize on AdSense, sponsorships, merch.", badge: "Ownership" },
              ].map((feature, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-violet-500/50 transition-all hover:-translate-y-1">
                  <div className="text-4xl mb-4">{feature.icon}</div>
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-xl font-bold">{feature.title}</h3>
                    <span className="text-xs px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">{feature.badge}</span>
                  </div>
                  <p className="text-white/60">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section id="comparison" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">SameFace vs. The Rest</h2>
              <p className="text-white/60 max-w-2xl mx-auto">We tested every major AI video tool. Here's how they stack up for serious creators.</p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="p-4 font-bold">Feature</th>
                    <th className="p-4 font-bold text-center">SameFace AI</th>
                    <th className="p-4 font-bold text-center">Runway Gen-3</th>
                    <th className="p-4 font-bold text-center">Sora</th>
                    <th className="p-4 font-bold text-center">Pika 2.0</th>
                    <th className="p-4 font-bold text-center">Luma Dream Machine</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    ["Character Consistency", "99.8% (DNA Lock)", "~60%", "~65%", "~68%", "~55%"],
                    ["Languages Supported", "100+", "English only", "English only", "English only", "English only"],
                    ["Native Lip-Sync", "Sub-frame phoneme", "Basic", "Basic", "Add-on", "None"],
                    ["Multi-Platform Auto-Publish", "✅ 6 platforms", "❌", "❌", "❌", "❌"],
                    ["Episode Render Time", "< 5 min", "~3 min", "~5 min", "~2 min", "~3 min"],
                    ["Commercial Rights", "✅ Full ownership", "✅", "✅", "✅", "✅"],
                    ["Series/Season Scheduling", "✅ Autonomous", "❌", "❌", "❌", "❌"],
                    ["Price (Pro/Month)", "$29", "$35", "Waitlist", "$35", "$30"],
                  ].map((row, i) => (
                    <tr key={i} className={i === 0 ? "bg-violet-500/10" : "hover:bg-white/3"}>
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

        {/* Use Cases */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Built for Every Creator</h2>
              <p className="text-white/60 max-w-2xl mx-auto">From solo YouTubers to media empires — SameFace scales with you.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { emoji: "🎬", title: "YouTube Series", desc: "Episodic cartoons with recurring characters that build loyal subscribers." },
                { emoji: "📱", title: "Shorts & Reels", desc: "Vertical 9:16 viral clips auto-optimized for algorithmic feeds." },
                { emoji: "🕵️", title: "Faceless Channels", desc: "Monetize automated channels without ever showing your face." },
                { emoji: "🌍", title: "Global Localization", desc: "One video → 20 languages with native voices & perfect lip-sync." },
                { emoji: "📚", title: "EdTech & Courses", desc: "Animated instructors that teach consistently across 100+ lessons." },
                { emoji: "🛒", title: "Brand Mascots", desc: "Turn logos into animated ambassadors for ads & social content." },
                { emoji: "🎮", title: "Gaming & Commentary", desc: "Mascots that react, review, and commentate on trends daily." },
                { emoji: "📰", title: "News & Explainers", desc: "Daily animated news shows in any language, published on autopilot." },
              ].map((uc, i) => (
                <Link key={i} href="/signup" className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-violet-500/50 transition-all hover:-translate-y-1 group">
                  <div className="text-4xl mb-3">{uc.emoji}</div>
                  <h3 className="text-lg font-bold mb-2 group-hover:text-violet-300 transition-colors">{uc.title}</h3>
                  <p className="text-white/60 text-sm">{uc.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">From Idea to Published in 4 Steps</h2>
              <p className="text-white/60 max-w-2xl mx-auto">No animation skills. No editing software. No manual uploading.</p>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: "01", title: "Design Character", desc: "Prompt or upload a sketch. We lock facial geometry, colors, style forever.", time: "30 sec" },
                { step: "02", title: "Generate Script", desc: "AI storyboarder breaks your premise into scenes with cameras & emotions.", time: "1 min" },
                { step: "03", title: "Pick Voice & Language", desc: "100+ voices, 100+ languages, voice cloning, native phoneme lip-sync.", time: "1 min" },
                { step: "04", title: "Auto-Publish Everywhere", desc: "One click → YouTube, TikTok, Instagram, Facebook, LinkedIn, X. Done.", time: "30 sec" },
              ].map((s, i) => (
                <div key={i} className="relative p-6 rounded-2xl bg-white/5 border border-white/10">
                  <div className="absolute -top-3 left-6 w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 flex items-center justify-center text-white font-black text-sm">
                    {s.step}
                  </div>
                  <div className="pt-8">
                    <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                    <p className="text-white/60 mb-4">{s.desc}</p>
                    <span className="text-xs text-violet-400 font-mono">⏱ {s.time}</span>
                  </div>
                  {i < 3 && (
                    <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-8 h-8 rounded-full bg-violet-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Creators Worldwide Choose SameFace</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { name: "Sarah Chen", role: "500K YouTube Subs • USA", quote: "Finally, an AI that doesn't make my character look different in every scene. The DNA Lock is a game-changer for my weekly series.", avatar: "🇺🇸" },
                { name: "Carlos Mendoza", role: "280K TikTok • Mexico", quote: "Publiqué en español, inglés y portugués con un clic. Mi audiencia en Latam y EE.UU. creció 3x en dos meses.", avatar: "🇲🇽" },
                { name: "Yuki Tanaka", role: "180K YouTube • Japan", quote: "日本語のリップシンクが完璧。キャラクターの一貫性が保たれるので、シリーズものが作れるようになった。", avatar: "🇯🇵" },
                { name: "Priya Sharma", role: "320K Instagram • India", quote: "Hindi, Tamil, English — same character, native lip-sync in all three. My regional channels finally look professional.", avatar: "🇮🇳" },
                { name: "Ahmed Hassan", role: "410K YouTube • UAE", quote: "Arabic dialect support with proper phoneme sync is unmatched. Published 60 episodes in 30 days solo.", avatar: "🇦🇪" },
                { name: "Emma Wilson", role: "220K Reels • UK", quote: "The auto-publisher saves me 15 hours/week. I batch-create on Sunday, schedule for the week, done.", avatar: "🇬🇧" },
              ].map((t, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-violet-500/30 transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl">{t.avatar}</span>
                    <div>
                      <div className="font-bold">{t.name}</div>
                      <div className="text-xs text-white/50">{t.role}</div>
                    </div>
                  </div>
                  <p className="text-white/80 italic">"{t.quote}"</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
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
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-violet-500/20 via-indigo-500/10 to-transparent border border-violet-500/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-violet-500/5 via-transparent to-indigo-500/5 opacity-50" />
              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl font-black mb-4">Ready to Generate Your First Video?</h2>
                <p className="text-white/70 mb-8 max-w-xl mx-auto">Join 10,000+ creators worldwide. Free pilot includes 3 episodes/month. Founder Pass: 50% off lifetime + 1,000 free 4K credits.</p>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-lg shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all hover:scale-105"
                >
                  Start Free Now →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}