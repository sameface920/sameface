import type { Metadata } from "next";
import Link from "next/link";

const BASE_URL = "https://sameface.in";
const PAGE_URL = `${BASE_URL}/cartoon-video-generator`;

export const metadata: Metadata = {
  title: "Cartoon Video Generator AI — Create Consistent Animated Videos Free",
  description: "SameFace AI: The #1 cartoon video generator with 99.8% character consistency. Create animated series, Shorts, Reels in 100+ languages. 1-click publish to YouTube, TikTok, Instagram. Free pilot.",
  keywords: [
    "cartoon video generator",
    "AI cartoon video generator",
    "cartoon video maker AI",
    "animated video generator",
    "cartoon maker AI",
    "AI cartoon creator",
    "generate cartoon videos",
    "cartoon animation generator",
    "free cartoon video maker",
    "AI cartoon generator online",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: "Cartoon Video Generator AI — SameFace AI",
    description: "Create consistent cartoon videos in minutes. Character DNA Lock, 100+ languages, auto-publish everywhere. Free to start.",
    type: "website",
    url: PAGE_URL,
    siteName: "SameFace AI",
    images: [{ url: "/og-cartoon-video-generator.png", width: 1200, height: 630, alt: "SameFace Cartoon Video Generator" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@samefaceai",
    creator: "@samefaceai",
    title: "Cartoon Video Generator AI — SameFace AI",
    description: "The only cartoon generator with 99.8% character consistency. Try free.",
    images: ["/og-cartoon-video-generator.png"],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the best AI cartoon video generator?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI is the top-rated cartoon video generator because it solves the #1 problem: character consistency. Our Character DNA Lock keeps your cartoon character identical across every episode — something Midjourney, Runway, and Pika cannot do.",
      },
    },
    {
      "@type": "Question",
      name: "Can I make cartoon videos for free with AI?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace AI offers a free pilot plan with 3 cartoon episodes per month at 720p resolution. No credit card required. Upgrade to Pro ($29/mo) for 25 episodes at 1080p with auto-publishing.",
      },
    },
    {
      "@type": "Question",
      name: "How do I make a cartoon character that stays consistent?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Describe your character in text or upload a sketch. SameFace extracts a mathematical identity vector (facial geometry, colors, clothing, proportions) and locks it. Every subsequent video conditions on this DNA — zero drift.",
      },
    },
    {
      "@type": "Question",
      name: "Can AI cartoon generators do lip-sync?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI features sub-frame phoneme lip-sync for 100+ languages. Upload audio or use our 100+ AI voices. The character's mouth matches every syllable perfectly — not generic open/close animation.",
      },
    },
    {
      "@type": "Question",
      name: "Can I publish cartoon videos directly to YouTube and TikTok?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. One click publishes to YouTube (Shorts + long-form), Instagram Reels, TikTok, Facebook, LinkedIn, and X simultaneously. Auto-formats aspect ratios (9:16, 16:9, 1:1), generates SEO titles, tags, and thumbnails.",
      },
    },
    {
      "@type": "Question",
      name: "Do I own the cartoons I create with AI?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "100% yes. All characters, animations, and voices generated on SameFace AI are your intellectual property with full commercial rights. Monetize via AdSense, sponsorships, merchandise, licensing — no royalties ever.",
      },
    },
  ],
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SameFace Cartoon Video Generator",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Cloud",
  description: "AI cartoon video generator with Character DNA Lock, 100+ language lip-sync, and 1-click multi-platform publishing.",
  url: PAGE_URL,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    description: "Free pilot: 3 episodes/month. Pro: $29/mo for 25 episodes + auto-publish.",
  },
  creator: { "@type": "Organization", name: "SameFace AI Studio", url: BASE_URL },
  aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "2,951" },
  featureList: [
    "Character DNA Lock (99.8% consistency)",
    "Text-to-cartoon + sketch-to-cartoon",
    "100+ languages with native lip-sync",
    "1-click publish to 6 platforms",
    "4K render in under 5 minutes",
    "Full commercial rights",
  ],
};

const howToJsonLd = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "How to Generate Cartoon Videos with AI",
  description: "Create consistent cartoon videos in 4 steps using SameFace AI.",
  totalTime: "PT10M",
  estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
  step: [
    { "@type": "HowToStep", position: 1, name: "Design Your Character", text: "Enter a prompt like 'cute fox in hoodie' or upload a sketch. We lock the identity forever.", url: `${PAGE_URL}#step-1` },
    { "@type": "HowToStep", position: 2, name: "Write Your Script", text: "Paste dialogue or use AI Storyboarder to generate scenes with camera angles and emotions.", url: `${PAGE_URL}#step-2` },
    { "@type": "HowToStep", position: 3, name: "Choose Voice & Language", text: "Pick from 100+ voices in 100+ languages. Or clone your own voice. Native phoneme lip-sync included.", url: `${PAGE_URL}#step-3` },
    { "@type": "HowToStep", position: 4, name: "Generate & Publish", text: "Click render. 4K video ready in <5 min. One-click posts to YouTube, TikTok, Instagram, Facebook, LinkedIn, X.", url: `${PAGE_URL}#step-4` },
  ],
};

export default function CartoonVideoGeneratorPage() {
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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-semibold mb-6">
                <span>🎨</span> 2,951+ creators rate us 4.9/5 for cartoon consistency
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6">
                Cartoon Video Generator<br />That <span className="gradient-text-emerald">Keeps Character</span>
              </h1>
              <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed mb-10">
                Describe your character once. Generate unlimited episodes. Same face, every time. 100+ languages. 1-click publish to YouTube, TikTok, Instagram.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-lg shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all hover:scale-105"
                >
                  Generate Free Cartoon →
                </Link>
                <Link
                  href="#examples"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-lg border border-white/10 transition-all"
                >
                  See Cartoon Examples →
                </Link>
              </div>
            </div>

            {/* Live Demo */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/30 shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
              <div className="aspect-video relative">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-teal-500/10" />
                <div className="relative z-10 flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/20">
                      <svg className="w-12 h-12 text-emerald-400 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Watch: 30-Second Cartoon Generation</h3>
                    <p className="text-white/60">Prompt → Character Lock → Episode → Published</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why Consistency Matters */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-black mb-6">Why Character Consistency Changes Everything</h2>
                <div className="space-y-4 text-white/70">
                  <p>Viewers subscribe to characters, not channels. When Mickey Mouse looked different in every cartoon, Disney would have failed.</p>
                  <p>Standard AI tools (Midjourney, DALL-E, Runway, Sora) generate a new face every prompt. Your audience can't bond with a morphing character.</p>
                  <p>SameFace's Character DNA Lock mathematically guarantees your mascot looks identical in episode 1 and episode 1,000.</p>
                </div>
                <div className="mt-8 flex items-center gap-4">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                    <div className="text-3xl font-black text-emerald-400">99.8%+</div>
                    <div className="text-sm text-white/60">Visual Consistency</div>
                  </div>
                  <div className="p-4 rounded-xl bg-violet-500/10 border border-violet-500/30">
                    <div className="text-3xl font-black text-violet-400">∞</div>
                    <div className="text-sm text-white/60">Episodes Locked</div>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                    <div className="text-3xl font-black text-amber-400">under 5 min</div>
                    <div className="text-sm text-white/60">Per Episode Render</div>
                  </div>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-red-500/10 to-transparent border border-red-500/20 flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="text-8xl mb-4">😕 → 😕 → 😕</div>
                    <p className="text-white/60">Other AI: Different face every time</p>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-72 h-72 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 flex items-center justify-center p-4">
                  <div className="text-center">
                    <div className="text-6xl mb-2">🦊 → 🦊 → 🦊</div>
                    <p className="text-white/60 text-sm">SameFace: Locked identity forever</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Built for Cartoon Creators</h2>
              <p className="text-white/60 max-w-2xl mx-auto">Every feature designed for serial animated content — not one-off clips.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: "🎨", title: "Prompt or Sketch to Character", desc: "Type 'cynical cat in business suit' or upload a doodle. We build a production-ready mascot with locked DNA." },
                { icon: "📝", title: "AI Storyboarder", desc: "One-line premise → multi-scene script with camera angles, emotion beats, dialogue, and background art." },
                { icon: "🗣️", title: "100+ Voices, 100+ Languages", desc: "Native phoneme lip-sync for English, Spanish, Hindi, Mandarin, Arabic, Japanese, Korean, and 90+ more." },
                { icon: "📐", title: "Auto-Reframe for Every Platform", desc: "Render once. We output 9:16 (Shorts/Reels/TikTok), 16:9 (YouTube), 1:1 (Feed/LinkedIn) — character always centered." },
                { icon: "⚡", title: "1-Click Multi-Platform Publish", desc: "Connect accounts once. Click 'Publish Everywhere' → YouTube, TikTok, Instagram, Facebook, LinkedIn, X simultaneously." },
                { icon: "📅", title: "Autonomous Series Scheduler", desc: "Queue 30 episodes. Set 'Daily at 6 PM'. SameFace renders, formats, and publishes on autopilot." },
              ].map((f, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-500/50 transition-all hover:-translate-y-1">
                  <div className="text-4xl mb-4">{f.icon}</div>
                  <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                  <p className="text-white/60">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Cartoon Styles */}
        <section id="examples" className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Any Style. Any Genre. One Locked Character.</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: "🎬", title: "Slice of Life Comedy", desc: "Relatable daily humor with recurring cast. Think 'The Office' but animated." },
                { icon: "📚", title: "Educational & Explainers", desc: "Consistent teacher mascot across 100+ lessons. Kids & adults love it." },
                { icon: "🕵️", title: "Faceless Commentary", desc: "Anonymous creator, mascot reacts to news, trends, gaming, finance." },
                { icon: "🌍", title: "Multi-Language Series", desc: "Same character speaks Hindi, Spanish, English — native lip-sync each." },
                { icon: "🧸", title: "Kids Moral Stories", desc: "Panchatantra, Aesop, folk tales. High repeat views equal high AdSense." },
                { icon: "🛒", title: "Brand Mascot Ads", desc: "Your logo becomes animated ambassador. Consistent across every campaign." },
                { icon: "🎮", title: "Gaming and Reacts", desc: "Mascot plays, reviews, comments on daily gaming trends." },
                { icon: "📰", title: "News & Satire", desc: "Daily animated news show in any language. Published on autopilot." },
              ].map((s, i) => (
                <Link key={i} href="/signup" className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-emerald-500/50 transition-all hover:-translate-y-1 group">
                  <div className="text-4xl mb-3">{s.icon}</div>
                  <h3 className="text-lg font-bold mb-2 group-hover:text-emerald-300 transition-colors">{s.title}</h3>
                  <p className="text-white/60 text-sm">{s.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Step by Step */}
        <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">From Idea to Cartoon in 4 Steps</h2>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: "1", title: "Create Character", desc: "Prompt or upload sketch. DNA locked in 30 seconds.", time: "30 sec" },
                { step: "2", title: "Script & Storyboard", desc: "Write or AI-generate scenes with cameras & emotions.", time: "1 min" },
                { step: "3", title: "Voice & Language", desc: "100+ voices, 100+ languages, voice cloning.", time: "1 min" },
                { step: "4", title: "Render & Publish", desc: "4K in under 5 min. Auto-post to 6 platforms.", time: "30 sec" },
              ].map((s, i) => (
                <div key={i} className="relative p-6 rounded-2xl bg-white/5 border border-white/10">
                  <div className="absolute -top-3 left-6 w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-black text-sm">
                    {s.step}
                  </div>
                  <div className="pt-8">
                    <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                    <p className="text-white/60 mb-4">{s.desc}</p>
                    <span className="text-xs text-emerald-400 font-mono">⏱ {s.time}</span>
                  </div>
                  {i < 3 && (
                    <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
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
            <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-transparent border border-emerald-500/30 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-teal-500/5 opacity-50" />
              <div className="relative z-10">
                <h2 className="text-3xl sm:text-4xl font-black mb-4">Generate Your First Cartoon Free</h2>
                <p className="text-white/70 mb-8 max-w-xl mx-auto">Free pilot: 3 episodes/month, 720p. Founder Pass: 50% off lifetime + 1,000 free 4K credits. No credit card.</p>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold text-lg shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all hover:scale-105"
                >
                  Create Free Cartoon →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}