import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SAMEFACE_BRAND } from "@/config/sameface";

const BASE_URL = "https://sameface.in";

const LANG_DATA: Record<string, { name: string; native: string; flag: string; speakers: string; region: string }> = {
  english: { name: "English", native: "English", flag: "🇺🇸", speakers: "1.5B+", region: "Global" },
  spanish: { name: "Spanish", native: "Español", flag: "🇪🇸", speakers: "550M+", region: "Spain, LatAm, US" },
  hindi: { name: "Hindi", native: "हिन्दी", flag: "🇮🇳", speakers: "600M+", region: "India, Global Diaspora" },
  mandarin: { name: "Mandarin Chinese", native: "中文", flag: "🇨🇳", speakers: "1.1B+", region: "China, Taiwan, Singapore" },
  arabic: { name: "Arabic", native: "العربية", flag: "🇸🇦", speakers: "420M+", region: "MENA, Global" },
  portuguese: { name: "Portuguese", native: "Português", flag: "🇧🇷", speakers: "260M+", region: "Brazil, Portugal, Africa" },
  bengali: { name: "Bengali", native: "বাংলা", flag: "🇧🇩", speakers: "270M+", region: "Bangladesh, West Bengal" },
  russian: { name: "Russian", native: "Русский", flag: "🇷🇺", speakers: "260M+", region: "Russia, CIS, Global" },
  japanese: { name: "Japanese", native: "日本語", flag: "🇯🇵", speakers: "125M+", region: "Japan, Global" },
  german: { name: "German", native: "Deutsch", flag: "🇩🇪", speakers: "135M+", region: "DACH, Europe" },
  korean: { name: "Korean", native: "한국어", flag: "🇰🇷", speakers: "80M+", region: "Korea, Global" },
  french: { name: "French", native: "Français", flag: "🇫🇷", speakers: "310M+", region: "France, Africa, Canada" },
  tamil: { name: "Tamil", native: "தமிழ்", flag: "🇮🇳", speakers: "85M+", region: "Tamil Nadu, Sri Lanka, Singapore, Malaysia" },
  telugu: { name: "Telugu", native: "తెలుగు", flag: "🇮🇳", speakers: "95M+", region: "Andhra, Telangana, Global" },
  marathi: { name: "Marathi", native: "मराठी", flag: "🇮🇳", speakers: "99M+", region: "Maharashtra, Global" },
  tamil: { name: "Tamil", native: "தமிழ்", flag: "🇮🇳", speakers: "85M+", region: "Tamil Nadu, Sri Lanka, Singapore, Malaysia" },
  urdu: { name: "Urdu", native: "اردو", flag: "🇵🇰", speakers: "230M+", region: "Pakistan, India, Global" },
  vietnamese: { name: "Vietnamese", native: "Tiếng Việt", flag: "🇻🇳", speakers: "85M+", region: "Vietnam, Global" },
  turkish: { name: "Turkish", native: "Türkçe", flag: "🇹🇷", speakers: "90M+", region: "Turkey, Europe, Global" },
  italian: { name: "Italian", native: "Italiano", flag: "🇮🇹", speakers: "68M+", region: "Italy, Switzerland, Global" },
  gujarati: { name: "Gujarati", native: "ગુજરાતી", flag: "🇮🇳", speakers: "56M+", region: "Gujarat, UK, US, Africa" },
  polish: { name: "Polish", native: "Polski", flag: "🇵🇱", speakers: "50M+", region: "Poland, Global" },
  ukrainian: { name: "Ukrainian", native: "Українська", flag: "🇺🇦", speakers: "45M+", region: "Ukraine, Global" },
  kannada: { name: "Kannada", native: "ಕನ್ನಡ", flag: "🇮🇳", speakers: "64M+", region: "Karnataka, Global" },
  malayalam: { name: "Malayalam", native: "മലയാളം", flag: "🇮🇳", speakers: "38M+", region: "Kerala, Gulf, Global" },
  oriya: { name: "Odia", native: "ଓଡ଼ିଆ", flag: "🇮🇳", speakers: "40M+", region: "Odisha, Global" },
  punjabi: { name: "Punjabi", native: "ਪੰਜਾਬੀ", flag: "🇮🇳", speakers: "113M+", region: "Punjab, Canada, UK, Global" },
  assamese: { name: "Assamese", native: "অসমীয়া", flag: "🇮🇳", speakers: "15M+", region: "Assam, Global" },
  thai: { name: "Thai", native: "ไทย", flag: "🇹🇭", speakers: "70M+", region: "Thailand, Global" },
  indonesian: { name: "Indonesian", native: "Bahasa Indonesia", flag: "🇮🇩", speakers: "200M+", region: "Indonesia, Global" },
  hebrew: { name: "Hebrew", native: "עברית", flag: "🇮🇱", speakers: "9M+", region: "Israel, Global" },
  dutch: { name: "Dutch", native: "Nederlands", flag: "🇳🇱", speakers: "25M+", region: "Netherlands, Belgium, Global" },
};

const FORMAT_DATA: Record<string, { name: string; aspect: string; platforms: string[]; description: string }> = {
  shorts: { name: "YouTube Shorts", aspect: "9:16", platforms: ["YouTube Shorts", "TikTok", "Instagram Reels"], description: "Vertical viral clips under 60 seconds optimized for algorithmic feeds" },
  reels: { name: "Instagram Reels", aspect: "9:16", platforms: ["Instagram Reels", "Facebook Reels"], description: "Vertical 9:16 videos up to 90 seconds with interactive features" },
  tiktok: { name: "TikTok Videos", aspect: "9:16", platforms: ["TikTok"], description: "Vertical viral content up to 10 minutes with trending sounds and effects" },
  youtube: { name: "YouTube Long-Form", aspect: "16:9", platforms: ["YouTube"], description: "Horizontal widescreen videos 8+ minutes for deep engagement and mid-roll ads" },
  facebook: { name: "Facebook Videos", aspect: "16:9 / 9:16", platforms: ["Facebook Watch", "Facebook Reels"], description: "Both horizontal and vertical formats for diverse Facebook audiences" },
  linkedin: { name: "LinkedIn Videos", aspect: "1:1 / 16:9", platforms: ["LinkedIn Feed", "LinkedIn Video"], description: "Professional square and widescreen videos for B2B audiences" },
};

interface Props {
  params: Promise<{ lang: string; format: string }>;
}

export async function generateStaticParams() {
  const langs = Object.keys(LANG_DATA);
  const formats = Object.keys(FORMAT_DATA);
  return langs.flatMap((lang) => formats.map((format) => ({ lang, format })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await params;
  if (!resolvedParams || !resolvedParams.lang || !resolvedParams.format) {
    return { title: "Page Not Found — SameFace AI" };
  }
  const { lang, format } = resolvedParams;
  const langInfo = LANG_DATA[lang.toLowerCase()];
  const formatInfo = FORMAT_DATA[format.toLowerCase()];

  if (!langInfo || !formatInfo) {
    return { title: "Page Not Found — SameFace AI" };
  }

  const title = `${langInfo.name} ${formatInfo.name} Cartoon Generator — Create Consistent Animated Videos`;
  const description = `Create ${langInfo.native} ${formatInfo.name.toLowerCase()} with AI. Consistent characters, native ${langInfo.name} lip-sync, 1-click publish. ${langInfo.speakers} speakers worldwide. Free pilot.`;
  const url = `${BASE_URL}/${lang}-cartoon-${format}`;

  return {
    title,
    description,
    keywords: [
      `${langInfo.name.toLowerCase()} cartoon generator`,
      `${langInfo.name.toLowerCase()} ${formatInfo.name.toLowerCase()} maker`,
      `AI cartoon ${langInfo.name.toLowerCase()}`,
      `${formatInfo.name.toLowerCase()} creator AI`,
      `consistent character ${langInfo.name.toLowerCase()}`,
      `${langInfo.name.toLowerCase()} lip sync AI`,
      `cartoon video ${langInfo.name.toLowerCase()}`,
    ],
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: "SameFace AI",
      locale: langInfo.name.toLowerCase().includes("indian") ? "en_IN" : "en_US",
      images: [{ url: `/og-${lang}-cartoon-${format}.png`, width: 1200, height: 630, alt: `${langInfo.name} ${formatInfo.name} Cartoon Generator` }],
    },
    twitter: {
      card: "summary_large_image",
      site: "@samefaceai",
      creator: "@samefaceai",
      title,
      description,
      images: [`/og-${lang}-cartoon-${format}.png`],
    },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  };
}

const faqJsonLd = (langInfo: typeof LANG_DATA[string], formatInfo: typeof FORMAT_DATA[string], url: string) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: `Can I create ${langInfo.native} ${formatInfo.name} with AI?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `Yes. SameFace AI generates complete ${langInfo.native} ${formatInfo.name.toLowerCase()} with native phoneme lip-sync, consistent characters, and 1-click publishing. Our ${langInfo.name} voice models capture authentic dialect nuances.`,
      },
    },
    {
      "@type": "Question",
      name: `How does ${langInfo.name} lip-sync work in SameFace?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `SameFace uses sub-frame phoneme neural modeling trained on native ${langInfo.name} speakers. Every syllable maps to precise mouth shapes (visemes) — not generic open/close animation. Supports ${langInfo.name} phonetic nuances including aspirated consonants, retroflexes, and nasal vowels.`,
      },
    },
    {
      "@type": "Question",
      name: `Can I publish ${langInfo.name} ${formatInfo.name} directly to social media?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `Absolutely. One click publishes to ${formatInfo.platforms.join(", ")} with platform-optimized aspect ratios (${formatInfo.aspect}), SEO titles, hashtags, and custom thumbnails. Auto-formats for each platform's requirements.`,
      },
    },
    {
      "@type": "Question",
      name: `Is the ${langInfo.name} character consistent across episodes?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `Yes. Character DNA Lock mathematically guarantees 99.8%+ visual consistency. Your ${langInfo.name} mascot's facial geometry, colors, clothing, and proportions stay identical across unlimited episodes.`,
      },
    },
    {
      "@type": "Question",
      name: `Do I own commercial rights to ${langInfo.name} cartoons I create?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `100% yes. All characters, animations, and voices are your intellectual property with full commercial rights. Monetize via AdSense, sponsorships, merchandise, licensing — no royalties ever.`,
      },
    },
  ],
});

const softwareJsonLd = (langInfo: typeof LANG_DATA[string], formatInfo: typeof FORMAT_DATA[string], url: string) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: `SameFace ${langInfo.name} ${formatInfo.name} Generator`,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Cloud",
  description: `AI-powered ${langInfo.native} ${formatInfo.name.toLowerCase()} generator with Character DNA Lock, native ${langInfo.name} phoneme lip-sync, and 1-click multi-platform publishing.`,
  url,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    description: "Free pilot: 3 episodes/month. Pro: $29/mo for 25 episodes + auto-publish.",
  },
  creator: { "@type": "Organization", name: "SameFace AI Studio", url: BASE_URL },
  aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", reviewCount: "2,800+" },
  featureList: [
    `Character DNA Lock (99.8% consistency)`,
    `Native ${langInfo.name} phoneme lip-sync`,
    `1-click publish to ${formatInfo.platforms.join(", ")}`,
    `Sub-5-minute 4K render`,
    `Full commercial rights`,
  ],
});

export default async function LangCartoonFormatPage({ params }: Props) {
  const { lang, format } = await params;

  if (!lang || !format) {
    notFound();
  }

  const langInfo = LANG_DATA[lang.toLowerCase()];
  const formatInfo = FORMAT_DATA[format.toLowerCase()];

  if (!langInfo || !formatInfo) {
    notFound();
  }

  const url = `${BASE_URL}/${lang}-cartoon-${format}`;
  const faqLd = faqJsonLd(langInfo, formatInfo, url);
  const softwareLd = softwareJsonLd(langInfo, formatInfo, url);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }} />

      <main className="min-h-screen bg-gradient-to-b from-[#0a0a0f] via-[#0d0920] to-[#080612] text-white">
        {/* Hero */}
        <section className="relative pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-sm font-semibold mb-6">
                <span>{langInfo.flag}</span> {langInfo.speakers} speakers • {formatInfo.aspect} • Native lip-sync
              </div>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-6">
                {langInfo.native} <span className="gradient-text-violet">{formatInfo.name}</span> Cartoon Generator
              </h1>
              <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed mb-10">
                Create consistent {langInfo.name} {formatInfo.name.toLowerCase()} with AI. Character DNA Lock, native {langInfo.name} phoneme lip-sync, 1-click publish to {formatInfo.platforms.join(", ")}. Free to start.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-lg shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all hover:scale-105"
                >
                  Generate Free {formatInfo.name} →
                </Link>
                <Link
                  href="/ai-video-generator"
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-lg border border-white/10 transition-all"
                >
                  View All Languages →
                </Link>
              </div>
            </div>

            {/* Demo */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/30 shadow-[0_50px_100px_rgba(0,0,0,0.5)]">
              <div className="aspect-video relative">
                <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 via-transparent to-indigo-500/10" />
                <div className="relative z-10 flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4 border border-white/20">
                      <svg className="w-12 h-12 text-violet-400 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                    <h3 className="text-xl font-bold mb-2">Watch: {langInfo.name} {formatInfo.name} Demo</h3>
                    <p className="text-white/60">Native lip-sync • Consistent character • Auto-publish</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why SameFace for this language/format */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl sm:text-4xl font-black mb-6">Why Creators Choose SameFace for {langInfo.name} {formatInfo.name}</h2>
                <div className="space-y-4 text-white/70">
                  <p>Most AI tools fail on {langInfo.name} because they're built for English. SameFace's Indic Phoneme Neural Engine handles every {langInfo.name} nuance natively.</p>
                  <p>Your {langInfo.name} mascot stays 99.8% consistent across unlimited {formatInfo.name.toLowerCase()} episodes. No morphing faces. No robotic accents.</p>
                  <p>One click publishes to {formatInfo.platforms.join(", ")} with {formatInfo.aspect} formatting, SEO titles, and custom thumbnails.</p>
                </div>
                <div className="mt-8 flex flex-wrap gap-4">
                  <span className="px-4 py-2 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-300 text-sm font-medium">Native {langInfo.name} Lip-Sync</span>
                  <span className="px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-medium">99.8% Consistency</span>
                  <span className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm font-medium">1-Click {formatInfo.platforms[0]} Publish</span>
                  <span className="px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-300 text-sm font-medium">4K in under 5 Min</span>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-violet-500/10 to-transparent border border-violet-500/20 flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="text-8xl mb-4">{langInfo.flag}</div>
                    <p className="text-white/60">{langInfo.name} {formatInfo.name} Ready</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Built for {langInfo.name} {formatInfo.name} Creators</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: "🎨", title: "Prompt or Sketch to Character", desc: `Describe your {langInfo.name} mascot in ${langInfo.native} or English. We lock the DNA forever.` },
                { icon: "🗣️", title: `Native ${langInfo.name} Voices`, desc: `100+ voices including ${langInfo.name} dialects. Sub-frame phoneme lip-sync for authentic pronunciation.` },
                { icon: "📐", title: `Perfect ${formatInfo.aspect} Format`, desc: `Auto-reframe for ${formatInfo.name}. Character always centered. Safe zones for platform UI.` },
                { icon: "⚡", title: `1-Click Multi-Platform`, desc: `Publish to ${formatInfo.platforms.join(", ")} simultaneously. SEO titles, tags, thumbnails auto-generated.` },
                { icon: "📝", title: "AI Storyboarder", desc: `One-line premise → multi-scene script with cameras, emotions, ${langInfo.native} dialogue.` },
                { icon: "📅", title: "Autonomous Scheduler", desc: `Queue 30 ${formatInfo.name.toLowerCase()}. Set frequency. We render & publish on autopilot.` },
              ].map((f, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-violet-500/50 transition-all hover:-translate-y-1">
                  <div className="text-4xl mb-4">{f.icon}</div>
                  <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                  <p className="text-white/60">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Language Stats */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">{langInfo.name} Audience Opportunity</h2>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
                <div className="text-4xl font-black text-violet-400 mb-2">{langInfo.speakers}</div>
                <div className="text-white/60">Native Speakers Worldwide</div>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
                <div className="text-4xl font-black text-emerald-400 mb-2">{formatInfo.platforms.length}+</div>
                <div className="text-white/60">Platforms Auto-Publish</div>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
                <div className="text-4xl font-black text-amber-400 mb-2">100+</div>
                <div className="text-white/60">Languages Supported</div>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
                <div className="text-4xl font-black text-blue-400 mb-2">under 5 min</div>
                <div className="text-white/60">Per Episode Render</div>
              </div>
            </div>
            <p className="text-center text-white/60 mt-8 max-w-2xl mx-auto">
              {langInfo.region}. {formatInfo.description}. SameFace unlocks this audience with native-quality content at scale.
            </p>
          </div>
        </section>

        {/* Step by Step */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 bg-white/2">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">From Idea to Published {formatInfo.name} in 4 Steps</h2>
            </div>
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { step: "1", title: "Design Character", desc: `Prompt in ${langInfo.native} or English. DNA locked in 30s.`, time: "30 sec" },
                { step: "2", title: "Script & Storyboard", desc: `Write or AI-generate scenes with ${langInfo.native} dialogue.`, time: "1 min" },
                { step: "3", title: "Voice & Language", desc: `${langInfo.name} voices, native phoneme lip-sync, voice cloning.`, time: "1 min" },
                { step: "4", title: "Render & Publish", desc: `4K ${formatInfo.aspect} under 5 min. Auto-post to ${formatInfo.platforms[0]}.`, time: "30 sec" },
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

        {/* FAQ */}
        <section className="py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Frequently Asked Questions</h2>
            </div>
            <div className="space-y-4">
              {faqLd.mainEntity.map((faq, i) => (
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
                <h2 className="text-3xl sm:text-4xl font-black mb-4">Create Your First {langInfo.name} {formatInfo.name} Free</h2>
                <p className="text-white/70 mb-8 max-w-xl mx-auto">Free pilot: 3 episodes/month, 720p. Founder Pass: 50% off lifetime + 1,000 free 4K credits. No credit card.</p>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-lg shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all hover:scale-105"
                >
                  Generate Free {formatInfo.name} →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}