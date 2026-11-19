import type { Metadata } from "next";
import Link from "next/link";

const BASE_URL = "https://sameface.in";
const PAGE_URL = `${BASE_URL}/ai-cartoon-generator`;

export const metadata: Metadata = {
  title: "AI Cartoon Generator — Create Consistent Cartoon Characters Free",
  description: "SameFace AI: The #1 AI cartoon generator with Character DNA Lock. Create consistent cartoon characters for series, Shorts, Reels. 100+ languages, 1-click publish. Free pilot.",
  keywords: [
    "AI cartoon generator",
    "cartoon character generator AI",
    "AI cartoon creator",
    "cartoon generator AI",
    "AI cartoon character maker",
    "generate cartoon characters AI",
    "AI cartoon maker free",
    "consistent cartoon character AI",
    "cartoon AI generator",
    "best AI cartoon generator 2026",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "AI Cartoon Generator — SameFace AI",
    description: "Generate consistent cartoon characters that never morph. 100+ languages, native lip-sync, 1-click multi-platform publishing. Free to start.",
    type: "website",
    url: PAGE_URL,
    siteName: "SameFace AI",
    images: [{ url: "/og-ai-cartoon-generator.png", width: 1200, height: 630, alt: "SameFace AI Cartoon Generator" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@samefaceai",
    creator: "@samefaceai",
    title: "AI Cartoon Generator — SameFace AI",
    description: "The only cartoon generator with 99.8% character consistency. Try free.",
    images: ["/og-ai-cartoon-generator.png"],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the best AI cartoon generator for consistent characters?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI is the only cartoon generator with Character DNA Lock technology, guaranteeing 99.8% visual consistency across unlimited generations. Other tools (Midjourney, DALL-E, Stable Diffusion) produce different faces every time.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI generate cartoon characters from text?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Describe your character in natural language ('cheerful robot with retro TV head, neon colors') or upload a rough sketch. SameFace builds a production-ready mascot with locked identity vector.",
      },
    },
    {
      "@type": "Question",
      name: "How do I keep my AI cartoon character consistent?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace extracts a 2,048-dimensional identity vector (facial geometry, color palette, clothing embeddings, stroke weight) and conditions every frame on this anchor. Mathematically impossible to drift.",
      },
    },
    {
      "@type": "Question",
      name: "Can the AI cartoon generator animate and lip-sync?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace generates complete animated episodes with sub-frame phoneme lip-sync in 100+ languages. Choose from 100+ AI voices or clone your own. Native dialect support for regional languages.",
      },
    },
    {
      "@type": "Question",
      name: "Can I use AI cartoon characters commercially?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "100% yes. All characters and animations created on SameFace AI are your intellectual property with full commercial rights. Monetize via AdSense, sponsorships, merch, licensing — no royalties.",
      },
    },
    {
      "@type": "Question",
      name: "Is there a free AI cartoon generator?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI offers a free pilot: 3 cartoon episodes/month at 720p with full character consistency and multi-platform publishing. No credit card. Upgrade to Pro ($29/mo) for 25 episodes at 1080p.",
      },
    },
  ],
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SameFace AI Cartoon Generator",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Cloud",
  description: "AI cartoon generator with Character DNA Lock, 100+ language lip-sync, and 1-click multi-platform publishing.",
  url: PAGE_URL,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    description: "Free pilot: 3 episodes/month. Pro: $29/mo for 25 episodes + auto-publish.",
  },
  creator: { "@type": "Organization", name: "SameFace AI Studio", url: BASE_URL },
  aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "3,012" },
  featureList: [
    "Character DNA Lock (99.8% consistency)",
    "Text-to-character + sketch-to-character",
    "100+ languages with native phoneme lip-sync",
    "Complete episode generation (not just images)",
    "1-click publish to 6 platforms",
    "Full commercial rights",
  ],
};

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Generate Cartoon Characters with AI",
  description: "Create consistent cartoon characters in 4 steps using SameFace AI.",
  totalTime: "PT10M",
  estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
  step: [
    { "@type": "HowToStep", position: 1, name: "Describe or Sketch Character", text: "Prompt like 'mischievous fox in hoodie' or upload a doodle. DNA locked instantly.", url: `${PAGE_URL}#step-1` },
    { "@type": "HowToStep", position: 2, name: "Generate Episode Script", text: "Write dialogue or AI-storyboard scenes with cameras, emotions, backgrounds.", url: `${PAGE_URL}#step-2` },
    { "@type": "HowToStep", position: 3, name: "Choose Voice & Language", text: "100+ voices, 100+ languages, voice cloning, native phoneme lip-sync.", url: `${PAGE_URL}#step-3` },
    { "@type": "HowToStep", position: 4, name: "Render & Auto-Publish", text: "4K episode in <5 min. One-click to YouTube, TikTok, Instagram, Facebook, LinkedIn, X.", url: `${PAGE_URL}#step-4` },
  ],
};

export default function AICartoonGeneratorPage() {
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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-300 text-sm font-semibold mb-6">
                <span>🎭</span> 3,012+ creators rate us 4.9/5 — #1 for Character Consistency
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6">
                AI Cartoon Generator<br />That <span className="gradient-text-pink">Never Morphs</span>
              </h1>
              <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed mb-10">
                Describe once. Generate forever. Same face, every episode. 100+ languages. Native lip-sync. 1-click publish to YouTube, TikTok, Instagram.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold text-lg shadow-[0_0_30px_rgba(236,72,153,0.4)] transition-all hover:scale-105"
                >
                  Generate Free Cartoon →
                </Link>
                <Link
                  href="#comparison"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-lg border border-white/10 transition-all"
                >
                  Compare vs Midjourney/DALL-E →
                </Link>
              </div>
            </div>

            {/* Demo */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/30 shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
              <div className="aspect-video relative">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-transparent to-rose-500/10" />
                <div className="relative z-10 flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/20">
                      <svg className="w-12 h-12 text-pink-400 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Watch: Character Consistency Demo</h3>
                    <p className="text-white/60">10 generations. Same character. Zero drift.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* The Consistency Problem */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-black mb-6">The Problem: Every Other AI Morphs Faces</h2>
                <div className="space-y-4 text-white/70">
                  <p>Midjourney, DALL-E 3, Stable Diffusion, Firefly — they're all image generators. Prompt "cartoon fox" 10 times, get 10 different foxes.</p>
                  <p>For serial content (YouTube series, brand mascots, recurring characters), this is a dealbreaker. Viewers bond with consistent characters.</p>
                  <p>SameFace is different: we're an <strong>episodic cartoon studio</strong>, not an image generator. Character DNA Lock mathematically guarantees identity.</p>
                </div>
                <div className="mt-8 grid sm:grid-cols-3 gap-4">
                  {[
                    { label: "Midjourney", value: "~65%", color: "red" },
                    { label: "DALL-E 3", value: "~70%", color: "red" },
                    { label: "SameFace", value: "99.8%+", color: "green" },
                  ].map((stat, i) => (
                    <div key={i} className={`p-4 rounded-xl bg-${stat.color}-500/10 border border-${stat.color}-500/30`}>
                      <div className="text-2xl font-black text-${stat.color}-400">{stat.value}</div>
                      <div className="text-sm text-white/60">{stat.label}</div>
                      <div className="text-xs text-white/40">Consistency Score</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-red-500/10 to-transparent border border-red-500/20 flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="text-6xl mb-4">🦊 🦊 🦊 🦊 🦊</div>
                    <p className="text-white/60">Other AI: Different every time</p>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-72 h-72 rounded-2xl bg-gradient-to-br from-green-500/10 to-transparent border border-green-500/20 flex items-center justify-center p-4">
                  <div className="text-center">
                    <div className="text-6xl mb-2">🦊 🦊 🦊 🦊 🦊</div>
                    <p className="text-white/60 text-sm">SameFace: Locked forever</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DNA Lock Deep Dive */}
        <section id="dna-lock" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Character DNA Lock: The Technology</h2>
              <p className="text-white/60 max-w-2xl mx-auto">Not prompt engineering. Mathematical identity anchoring.</p>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: "1", title: "Identity Extraction", desc: "From prompt or sketch, compute 2,048-dim vector: facial landmarks, color hex codes, clothing embeddings, stroke weights." },
                { step: "2", title: "Constraint Manifold", desc: "Build differentiable manifold defining valid variations (expressions, angles, lighting) without identity drift." },
                { step: "3", title: "Frame Conditioning", desc: "Every render pass conditions on identity anchor. Off-model generation mathematically suppressed." },
                { step: "4", title: "Automated Verification", desc: "Perceptual hashing validates 99.8%+ similarity per frame. Failed frames auto-re-render." },
              ].map((s, i) => (
                <div key={i} className="relative p-6 rounded-2xl bg-white/5 border border-white/10">
                  <div className="absolute -top-3 left-6 w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white font-black text-sm">
                    {s.step}
                  </div>
                  <div className="pt-8">
                    <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                    <p className="text-white/60">{s.desc}</p>
                  </div>
                  {i < 3 && (
                    <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section id="comparison" className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">SameFace vs Image Generators</h2>
              <p className="text-white/60">We're not in the same category. We're an episodic cartoon studio.</p>
            </div>
            <div className="overflow-x-auto rounded-xl border border-white/10">
              <table className="w-full text-left">
                <thead className="bg-white/5 border-b border-white/10">
                  <tr>
                    <th className="p-4 font-bold">Capability</th>
                    <th className="p-4 font-bold text-center">SameFace AI</th>
                    <th className="p-4 font-bold text-center">Midjourney v6</th>
                    <th className="p-4 font-bold text-center">DALL-E 3</th>
                    <th className="p-4 font-bold text-center">Stable Diffusion</th>
                    <th className="p-4 font-bold text-center">Leonardo AI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    ["Character Consistency", "99.8% (DNA Lock)", "~65% (Ref)", "~70% (Ref)", "~75% (LoRA)", "~75% (Model)"],
                    ["Output Type", "Animated Episodes", "Static Images", "Static Images", "Static Images", "Static Images"],
                    ["Lip-Sync Animation", "✅ Phoneme-level", "❌", "❌", "❌", "❌"],
                    ["Languages", "100+ Native", "Visual Only", "Visual Only", "Visual Only", "Visual Only"],
                    ["Video Generation", "✅ Complete Episodes", "❌", "❌", "❌ (Video addon)", "❌"],
                    ["Auto-Publish", "✅ 6 Platforms", "❌", "❌", "❌", "❌"],
                    ["Series Scheduling", "✅ Autonomous", "❌", "❌", "❌", "❌"],
                    ["Commercial Rights", "✅ Full Ownership", "✅", "✅", "✅", "✅"],
                  ].map((row, i) => (
                    <tr key={i} className={i === 0 ? "bg-pink-500/10" : "hover:bg-white/3"}>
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
        <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">What Will You Create?</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { emoji: "📺", title: "YouTube Series", desc: "Recurring mascot builds loyal subscriber base across seasons." },
                { emoji: "📱", title: "Shorts & Reels Star", desc: "Vertical viral clips with instantly recognizable character." },
                { emoji: "🕵️", title: "Faceless Channel Host", desc: "Anonymous creator, mascot does all the talking." },
                { emoji: "🌍", title: "Polyglot Mascot", desc: "Same character speaks 20 languages with native lip-sync." },
                { emoji: "📚", title: "EdTech Instructor", desc: "Consistent teacher across 100+ course videos." },
                { emoji: "🛒", title: "Brand Ambassador", desc: "Logo → animated mascot for every campaign." },
                { emoji: "🎮", title: "Gaming Reactor", desc: "Mascot comments on daily gaming trends." },
                { emoji: "📰", title: "News Anchor", desc: "Daily animated news in any language on autopilot." },
              ].map((uc, i) => (
                <Link key={i} href="/signup" className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-pink-500/50 transition-all hover:-translate-y-1 group">
                  <div className="text-4xl mb-3">{uc.emoji}</div>
                  <h3 className="text-lg font-bold mb-2 group-hover:text-pink-300 transition-colors">{uc.title}</h3>
                  <p className="text-white/60 text-sm">{uc.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Step by Step */}
        <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">From Concept to Cartoon Series in 4 Steps</h2>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: "1", title: "Design Character", desc: "Prompt or sketch. DNA locked in 30 seconds.", time: "30 sec" },
                { step: "2", title: "Script Episodes", desc: "Write or AI-generate storyboards with cameras & emotions.", time: "1 min" },
                { step: "3", title: "Voice & Language", desc: "100+ voices, 100+ languages, cloning, native lip-sync.", time: "1 min" },
                { step: "4", title: "Render & Publish", desc: "4K episode <5 min. Auto-post to 6 platforms.", time: "30 sec" },
              ].map((s, i) => (
                <div key={i} className="relative p-6 rounded-2xl bg-white/5 border border-white/10">
                  <div className="absolute -top-3 left-6 w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white font-black text-sm">
                    {s.step}
                  </div>
                  <div className="pt-8">
                    <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                    <p className="text-white/60 mb-4">{s.desc}</p>
                    <span className="text-xs text-pink-400 font-mono">⏱ {s.time}</span>
                  </div>
                  {i < 3 && (
                    <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                    </div>
                  )}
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
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-pink-500/20 via-rose-500/10 to-transparent border border-pink-500/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500/5 via-transparent to-rose-500/5 opacity-50" />
              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl font-black mb-4">Generate Your First Cartoon Character Free</h2>
                <p className="text-white/70 mb-8 max-w-xl mx-auto">Free pilot: 3 episodes/month, 720p. Founder Pass: 50% off lifetime + 1,000 free 4K credits. No credit card.</p>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold text-lg shadow-[0_0_30px_rgba(236,72,153,0.4)] transition-all hover:scale-105"
                >
                  Generate Free Cartoon →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}