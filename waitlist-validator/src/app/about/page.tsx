import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About SameFace AI — Consistent AI Cartoon Studio for Indian Creators",
  description:
    "Learn about SameFace AI, the team behind the technology, and our mission to help Indian creators build consistent cartoon series in 14+ regional languages.",
  alternates: { canonical: "https://sameface.in/about" },
  robots: { index: true, follow: true },
};

const teamMembers = [
  {
    name: "Karn Deo",
    role: "Developer and Idea",
    bio: "Building the core technology, character consistency pipelines, and creative vision behind SameFace AI to empower creators across Bharat and worldwide.",
    email: "karndeo@sameface.in",
    emoji: "💡",
  },
  {
    name: "Priyanshu Anand",
    role: "Developer",
    bio: "Engineering the platform infrastructure, AI pipelines, and seamless user experience that powers SameFace AI from the ground up.",
    email: "work@sameface.in",
    emoji: "⚙️",
  },
  {
    name: "SameFace AI Team",
    role: "Engineering & Research",
    bio: "A dedicated team of AI engineers, animators, and designers building the world's most consistent 2D cartoon generation engine.",
    email: "work@sameface.in",
    emoji: "🚀",
  },
];

const stats = [
  { value: "14+", label: "Indian Regional Languages" },
  { value: "100%", label: "Character Consistency" },
  { value: "4", label: "Auto-Publishing Platforms" },
  { value: "< 5 min", label: "Episode Render Time" },
];

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  name: "About SameFace AI",
  url: "https://sameface.in/about",
  description:
    "SameFace AI is building the next-generation consistent cartoon studio and multi-platform auto-publisher for Indian and global creators.",
  mainEntity: {
    "@type": "Organization",
    name: "SameFace AI Studio",
    url: "https://sameface.in",
    member: [
      {
        "@type": "Person",
        name: "Karn Deo",
        email: "karndeo@sameface.in",
        jobTitle: "Developer and Idea",
      },
      {
        "@type": "Person",
        name: "Priyanshu Anand",
        email: "work@sameface.in",
        jobTitle: "Developer",
      },
    ],
  },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://sameface.in" },
    { "@type": "ListItem", position: 2, name: "About", item: "https://sameface.in/about" },
  ],
};

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <main className="min-h-screen bg-black text-zinc-100">
      {/* Header */}
      <div className="border-b border-zinc-900 px-4 py-5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-extrabold text-white tracking-tight hover:text-indigo-400 transition-colors">
            SameFace AI
          </Link>
          <Link href="/" className="text-xs text-zinc-400 hover:text-white transition-colors">
            ← Back to Home
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="py-20 px-4 text-center border-b border-zinc-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(108,77,255,0.12),transparent_60%)] pointer-events-none" />
        <div className="max-w-3xl mx-auto relative z-10">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-indigo-400 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-6">
            Our Story
          </span>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-6 leading-tight">
            Built for{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-amber-300 bg-clip-text text-transparent">
              Bharat&apos;s Creators
            </span>
          </h1>
          <p className="text-zinc-300 text-lg leading-relaxed max-w-2xl mx-auto">
            SameFace AI was born from a simple frustration: Indian creators were being left behind by AI tools
            that didn&apos;t understand regional languages, couldn&apos;t keep characters consistent, and required
            professional animators to produce great content.
          </p>
          <p className="text-zinc-400 text-base leading-relaxed max-w-2xl mx-auto mt-4">
            We built SameFace to change that — giving every solo creator in India the power of a full animation
            studio, in their own language, at the click of a button.
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-4 border-b border-zinc-900">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-400 mb-3 block">Our Mission</span>
            <h2 className="text-3xl font-bold text-white mb-4">
              Democratize AI animation for 500 million Indian content creators
            </h2>
            <p className="text-zinc-300 leading-relaxed">
              India has the world&apos;s largest creator economy, yet most AI video tools are built for English-only,
              Western audiences. SameFace is built ground-up for Bharat — with support for Hindi, Tamil, Telugu,
              Kannada, Malayalam, Bengali, and 8+ more regional languages.
            </p>
            <p className="text-zinc-300 leading-relaxed mt-3">
              Our Character DNA Lock technology solves the biggest problem in AI animation: consistency.
              Your mascot&apos;s face, clothing, and style stay identical across 1,000+ episodes — automatically.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div key={s.label} className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-center">
                <div className="text-3xl font-black text-white mb-1">{s.value}</div>
                <div className="text-xs text-zinc-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-16 px-4 border-b border-zinc-900">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-4 inline-block">
              The Team
            </span>
            <h2 className="text-3xl font-bold text-white mt-4">Meet the builders</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 max-w-3xl mx-auto gap-6">
            {teamMembers.map((m) => (
              <div key={m.name} className="p-8 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-indigo-500/40 transition-colors">
                <div className="text-5xl mb-4">{m.emoji}</div>
                <h3 className="text-xl font-bold text-white">{m.name}</h3>
                <p className="text-sm text-indigo-400 font-medium mb-3">{m.role}</p>
                <p className="text-zinc-400 text-sm leading-relaxed">{m.bio}</p>
                <a
                  href={`mailto:${m.email}`}
                  className="inline-block mt-4 text-xs text-zinc-500 hover:text-amber-300 transition-colors font-mono underline"
                >
                  {m.email}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 px-4 border-b border-zinc-900">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white">Our Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: "🇮🇳", title: "India-First", desc: "Every feature is built with Indian creators, languages, and platforms in mind first." },
              { icon: "🔒", title: "Creator Ownership", desc: "You own 100% of everything you create with SameFace AI. Full commercial rights, always." },
              { icon: "⚡", title: "Speed & Scale", desc: "From character design to published episode in under 5 minutes. Build at the speed of ideas." },
            ].map((v) => (
              <div key={v.title} className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-center">
                <div className="text-4xl mb-3">{v.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">{v.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-4">Join us in building the future</h2>
          <p className="text-zinc-400 mb-8">
            Be part of the first batch of creators to get access. Secure your Founder Pass before we launch.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/#signup"
              className="px-8 py-4 rounded-xl bg-indigo-600 text-white font-bold text-sm hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20"
            >
              Join the Waitlist →
            </Link>
            <a
              href="mailto:work@sameface.in"
              className="px-8 py-4 rounded-xl bg-zinc-900 text-white font-bold text-sm hover:bg-zinc-800 transition-colors border border-zinc-700"
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </main>
    </>
  );
}
