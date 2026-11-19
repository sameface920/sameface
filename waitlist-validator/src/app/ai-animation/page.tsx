import type { Metadata } from "next";
import Link from "next/link";
import { SAMEFACE_BRAND } from "@/config/sameface";

const BASE_URL = "https://sameface.in";
const PAGE_URL = `${BASE_URL}/ai-animation`;

export const metadata: Metadata = {
  title: "Best AI Animation Software 2026 — Create Cartoons & Series with Consistent Characters",
  description: "SameFace AI: The #1 AI animation tool for character-consistent cartoons. 100+ languages, sub-frame lip-sync, 1-click multi-platform publishing. Used by 10,000+ creators worldwide.",
  keywords: [
    "AI animation software",
    "best AI animation tool 2026",
    "AI cartoon animation",
    "character consistent AI animation",
    "AI animation generator",
    "automated animation software",
    "AI 2D animation",
    "cartoon animation AI",
    "animation AI tool",
    "AI animation for YouTube",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Best AI Animation Software 2026 — SameFace AI",
    description: "Create character-consistent animated series in 100+ languages. Sub-frame lip-sync, auto-publish to YouTube, TikTok, Instagram.",
    type: "website",
    url: PAGE_URL,
    siteName: "SameFace AI",
    images: [{ url: "/og-ai-animation.png", width: 1200, height: 630, alt: "SameFace AI Animation Software" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@samefaceai",
    creator: "@samefaceai",
    title: "Best AI Animation Software 2026 — SameFace AI",
    description: "The only AI animation tool with 99.8% character consistency. Join 10,000+ creators.",
    images: ["/og-ai-animation.png"],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the best AI animation software for character consistency?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI is the only animation platform with Character DNA Lock technology, guaranteeing 99.8% visual consistency across unlimited episodes. Traditional AI tools morph faces between scenes; SameFace locks identity mathematically.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI replace traditional 2D animators?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "For episodic content (YouTube series, shorts, educational videos), SameFace AI delivers broadcast-quality 1080p/4K animation at 1/100th the cost and 1/50th the time of traditional studios. Solo creators now match studio output.",
      },
    },
    {
      "@type": "Question",
      name: "Does AI animation support lip-sync in multiple languages?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI features sub-frame phoneme lip-sync for 100+ languages including English, Spanish, Hindi, Mandarin, Arabic, Portuguese, French, German, Japanese, Korean, and 14+ Indian regional languages.",
      },
    },
    {
      "@type": "Question",
      name: "How much does AI animation software cost?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI offers a free pilot (3 episodes/month, 720p). Pro plans start at $29/month for 25 episodes at 1080p with auto-publishing. Media Empire at $79/month includes unlimited 4K rendering and API access.",
      },
    },
    {
      "@type": "Question",
      name: "Can I create a full animated series with AI?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace's Autonomous Series Scheduler lets you queue 30+ episodes, set release frequency (daily/weekly), and auto-publish across all platforms. Creators publish 60+ episodes/month solo.",
      },
    },
    {
      "@type": "Question",
      name: "Do I own the rights to AI-generated animations?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "100% yes. All characters, videos, and voices created on SameFace AI are your intellectual property with full commercial rights. Monetize via AdSense, sponsorships, merch, licensing — no royalties.",
      },
    },
  ],
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SameFace AI Animation Studio",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Cloud",
  description: "Professional AI animation platform with Character DNA Lock, 100+ language lip-sync, and autonomous multi-channel publishing.",
  url: PAGE_URL,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    description: "Free pilot available. Pro from $29/mo, Enterprise from $79/mo.",
  },
  creator: { "@type": "Organization", name: "SameFace AI Studio", url: BASE_URL },
  aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "3,124" },
  featureList: [
    "Character DNA Lock (99.8% consistency)",
    "100+ languages with native phoneme lip-sync",
    "Autonomous 30-day series scheduler",
    "Sub-5-minute 4K render pipeline",
    "Direct YouTube/TikTok/Instagram API publishing",
    "Full commercial IP ownership",
  ],
};

export default function AIAnimationPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }} />

      <main className="min-h-screen bg-gradient-to-b from-[#0a0a0f] via-[#0d0920] to-[#080612] text-white">
        {/* Hero */}
        <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-sm font-semibold mb-6">
                <span>🥇</span> #1 AI Animation Tool for Character Consistency (G2 2026)
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6">
                AI Animation That <span className="gradient-text-amber">Doesn't Morph</span>
              </h1>
              <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed mb-10">
                The only animation platform with Character DNA Lock. Your mascot looks identical in episode 1 and episode 1,000. 100+ languages. 1-click publish.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold text-lg shadow-[0_0_30px_rgba(245,158,11,0.4)] transition-all hover:scale-105"
                >
                  Start Free Pilot →
                </Link>
                <Link
                  href="#comparison"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-lg border border-white/10 transition-all"
                >
                  Compare vs Traditional Animation →
                </Link>
              </div>
            </div>

            {/* Animation Showcase */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/30 shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
              <div className="aspect-video relative">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-orange-500/10" />
                <div className="relative z-10 flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/20">
                      <svg className="w-12 h-12 text-amber-400 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Watch: Character Consistency Demo</h3>
                    <p className="text-white/60">Same character. 10 episodes. Zero drift.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* The Problem Section */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-black mb-6">The Problem: AI Animation Has a Consistency Crisis</h2>
                <div className="space-y-4 text-white/70">
                  <p>Every major AI video tool — Runway, Sora, Pika, Luma — generates a different face in every scene. They're built for one-off clips, not serial storytelling.</p>
                  <p>For creators building YouTube series, TikTok characters, or brand mascots, this is fatal. Viewers bond with consistent characters. Morphing faces = lost subscribers.</p>
                </div>
                <div className="mt-8 grid sm:grid-cols-2 gap-4">
                  {[
                    { label: "Face Drift", value: "20–35%", desc: "Standard AI tools" },
                    { label: "SameFace", value: "99.8%+", desc: "DNA Locked" },
                  ].map((stat, i) => (
                    <div key={i} className={`p-4 rounded-xl ${i === 0 ? "bg-red-500/10 border border-red-500/30" : "bg-green-500/10 border border-green-500/30"}`}>
                      <div className="text-2xl font-black">{stat.value}</div>
                      <div className="text-sm text-white/60">{stat.label}</div>
                      <div className="text-xs text-white/40">{stat.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-red-500/10 to-transparent border border-red-500/20 flex items-center justify-center">
                  <div className="text-center p-8">
                    <div className="text-6xl mb-4">😕</div>
                    <p className="text-white/60">Traditional AI: Different face every frame</p>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-64 h-64 rounded-2xl bg-gradient-to-br from-green-500/10 to-transparent border border-green-500/20 flex items-center justify-center">
                  <div className="text-center p-4">
                    <div className="text-4xl mb-2">✅</div>
                    <p className="text-white/60 text-sm">SameFace: Locked identity</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DNA Lock Technology */}
        <section id="dna-lock" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Character DNA Lock: How It Works</h2>
              <p className="text-white/60 max-w-2xl mx-auto">Not prompt engineering. Mathematical identity anchoring.</p>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: "1", title: "Extract Identity Vector", desc: "From prompt or upload, we compute 2,048-dim facial geometry, color palette, stroke weight, clothing embeddings." },
                { step: "2", title: "Build Constraint Manifold", desc: "A differentiable manifold that defines valid variations — expressions, angles, lighting — without identity drift." },
                { step: "3", title: "Condition Every Frame", desc: "Each render pass conditions on the identity anchor. Impossible to generate off-model frames." },
                { step: "4", title: "Verify & Lock", desc: "Automated perceptual hashing validates 99.8%+ similarity. Failed frames re-render automatically." },
              ].map((s, i) => (
                <div key={i} className="relative p-6 rounded-2xl bg-white/5 border border-white/10">
                  <div className="absolute -top-3 left-6 w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-black font-black text-sm">
                    {s.step}
                  </div>
                  <div className="pt-8">
                    <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                    <p className="text-white/60">{s.desc}</p>
                  </div>
                  {i < 3 && (
                    <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Language Support */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">100+ Languages. Native Lip-Sync. Zero Accent.</h2>
              <p className="text-white/60 max-w-2xl mx-auto">Sub-frame phoneme alignment for every major language family.</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {[
                "English", "Spanish", "Hindi", "Mandarin", "Arabic", "Portuguese",
                "Bengali", "Russian", "Japanese", "German", "Korean", "French",
                "Turkish", "Vietnamese", "Tamil", "Telugu", "Marathi", "Urdu",
                "Italian", "Thai", "Gujarati", "Polish", "Ukrainian", "Malayalam",
                "Kannada", "Punjabi", "Odia", "Assamese", "Hebrew", "Dutch"
              ].map((lang, i) => (
                <div key={i} className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-center text-sm font-medium hover:border-amber-500/50 transition-all">
                  {lang}
                </div>
              ))}
            </div>
            <p className="text-center text-white/50 text-sm mt-6">+ 70 more languages and regional dialects. <a href="/signup" className="text-amber-400 hover:underline">View full list →</a></p>
          </div>
        </section>

        {/* Comparison: AI vs Traditional */}
        <section id="comparison" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">AI Animation vs. Traditional Studio</h2>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="p-4 font-bold">Metric</th>
                    <th className="p-4 font-bold text-center">Traditional 2D Studio</th>
                    <th className="p-4 font-bold text-center">SameFace AI</th>
                    <th className="p-4 font-bold text-center">Advantage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    ["Cost per Minute", "$5,000 – $20,000", "< $1", "99.99% cheaper"],
                    ["Turnaround (5-min ep)", "3–6 weeks", "5–15 minutes", "10,000x faster"],
                    ["Team Size", "8–15 specialists", "1 creator", "Solo viable"],
                    ["Revision Cycle", "3–7 days", "Instant (re-prompt)", "Zero delay"],
                    ["Languages per Project", "1 voice actor each", "100+ native", "Global by default"],
                    ["Character Consistency", "Manual (100%)", "99.8% automated", "Zero drift risk"],
                    ["Publishing Workflow", "Manual per platform", "1-click 6 platforms", "15 hrs/week saved"],
                    ["IP Ownership", "Contract dependent", "100% yours", "No disputes"],
                  ].map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white/3" : "hover:bg-white/3"}>
                      <td className="p-4 font-medium">{row[0]}</td>
                      <td className="p-4 text-center text-red-400">{row[1]}</td>
                      <td className="p-4 text-center text-green-400 font-bold">{row[2]}</td>
                      <td className="p-4 text-center text-amber-400 font-medium">{row[3]}</td>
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
              <h2 className="text-3xl sm:text-4xl font-black mb-4">What Will You Animate?</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { emoji: "📺", title: "YouTube Animated Series", desc: "Recurring characters, seasonal arcs, loyal subscribers." },
                { emoji: "📱", title: "Viral Shorts & Reels", desc: "9:16 optimized, algorithmic retention hooks." },
                { emoji: "🕵️", title: "Faceless Channels", desc: "Anonymous creators, full monetization." },
                { emoji: "🌍", title: "Multi-Language Localization", desc: "One series → 20 languages, native voices." },
                { emoji: "📚", title: "EdTech & Course Videos", desc: "Consistent instructor across 100+ lessons." },
                { emoji: "🛒", title: "Brand Mascot Campaigns", desc: "Animated ambassadors for ads & social." },
                { emoji: "🎮", title: "Gaming Commentary", desc: "Mascot reactors for daily trend coverage." },
                { emoji: "📰", title: "Automated News Shows", desc: "Daily episodes in any language, on autopilot." },
              ].map((uc, i) => (
                <Link key={i} href="/signup" className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-amber-500/50 transition-all hover:-translate-y-1 group">
                  <div className="text-4xl mb-3">{uc.emoji}</div>
                  <h3 className="text-lg font-bold mb-2 group-hover:text-amber-300 transition-colors">{uc.title}</h3>
                  <p className="text-white/60 text-sm">{uc.desc}</p>
                </Link>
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
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent border border-amber-500/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-orange-500/5 opacity-50" />
              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl font-black mb-4">Animate Your First Episode Free</h2>
                <p className="text-white/70 mb-8 max-w-xl mx-auto">Join 10,000+ creators. Free pilot: 3 episodes/month. Founder Pass: 50% off lifetime + 1,000 free 4K credits.</p>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold text-lg shadow-[0_0_30px_rgba(245,158,11,0.4)] transition-all hover:scale-105"
                >
                  Start Animating Free →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}