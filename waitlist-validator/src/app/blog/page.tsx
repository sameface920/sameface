import type { Metadata } from "next";
import Link from "next/link";
import { BLOG_POSTS } from "@/data/blogPosts";
import BlogListClient from "./BlogListClient";
import { SAMEFACE_BRAND } from "@/config/sameface";

export const metadata: Metadata = {
  title: "Creator Resources & AI Cartoon Guides — Sameface Studio",
  description:
    "24+ actionable guides on building faceless YouTube cartoon channels, character consistency with AI, 120+ language lip-sync, and monetization.",
  alternates: { canonical: "https://sameface.in/blog" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Creator Resources & AI Cartoon Guides — Sameface Studio",
    description:
      "Master faceless YouTube channels, cartoon animation, and multi-channel social media automation.",
    url: "https://sameface.in/blog",
    type: "website",
    images: [{ url: "/sameface-logo.svg", width: 800, height: 800 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Creator Resources & AI Cartoon Guides — Sameface Studio",
    description: "24+ guides for worldwide animated cartoon creators.",
    images: ["/sameface-logo.svg"],
  },
};

const collectionJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "Sameface AI Creator Guides & Blog",
  url: "https://sameface.in/blog",
  description:
    "Guides, tutorials, and benchmarks on building consistent AI cartoon channels, regional language lip-sync, and YouTube automation.",
  publisher: {
    "@type": "Organization",
    name: "Sameface AI Cartoon Studio",
    url: "https://sameface.in",
    logo: "https://sameface.in/sameface-logo.svg",
  },
  hasPart: BLOG_POSTS.map((p) => ({
    "@type": "Article",
    headline: p.title,
    url: `https://sameface.in/blog/${p.slug}`,
    description: p.description,
    datePublished: p.publishedTime,
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://sameface.in" },
    { "@type": "ListItem", position: 2, name: "Blog", item: "https://sameface.in/blog" },
  ],
};

export default function BlogIndexPage() {
  const featuredPost = BLOG_POSTS[0];

  return (
    <>
      {/* Schema.org CollectionPage & Breadcrumb JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <main className="min-h-screen bg-[#080612] text-white selection:bg-[#6C4DFF]/40 selection:text-white">
        {/* Background ambient radial glows */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-r from-[#6C4DFF]/20 via-[#FF5C93]/15 to-[#FFC83D]/10 blur-[140px] rounded-full" />
          <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#6C4DFF]/10 blur-[120px] rounded-full" />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: "radial-gradient(rgba(108,77,255,0.7) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          />
        </div>

        {/* Top Header */}
        <header className="border-b border-white/8 sticky top-0 bg-[#080612]/75 backdrop-blur-xl z-40 px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link href="/newhomepage" className="flex items-center gap-3 group">
              <div className="relative w-9 h-9 rounded-2xl overflow-hidden flex items-center justify-center bg-[#6C4DFF] shadow-[0_0_20px_rgba(108,77,255,0.5)] group-hover:scale-105 transition-transform">
                <img
                  src={SAMEFACE_BRAND.logo}
                  alt={SAMEFACE_BRAND.name}
                  className="w-full h-full object-contain p-1"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-heading font-black text-lg tracking-tight text-white leading-none">
                  {SAMEFACE_BRAND.name}
                </span>
                <span className="text-[9px] font-bold font-heading text-[#FFC83D] tracking-widest uppercase">
                  Creator Knowledge Base
                </span>
              </div>
            </Link>

            <nav className="flex items-center gap-4 text-xs font-heading font-bold">
              <Link href="/newhomepage" className="text-white/60 hover:text-white transition-colors hidden sm:inline">
                Studio
              </Link>
              <Link href="/how-it-works" className="text-white/60 hover:text-white transition-colors hidden sm:inline">
                How It Works
              </Link>
              <Link href="/pricing" className="text-white/60 hover:text-white transition-colors hidden sm:inline">
                Pricing
              </Link>
              <Link
                href="/signup"
                className="btn-enterprise px-4 py-2 rounded-xl bg-[#6C4DFF] text-white hover:bg-[#7c5fff] shadow-[0_0_15px_rgba(108,77,255,0.4)] transition-all"
              >
                Start Free →
              </Link>
            </nav>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden text-center">
          <div className="max-w-4xl mx-auto relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-[#6C4DFF]/30 font-heading font-bold text-xs text-[#a78bff] mb-6">
              <span>📚</span>
              <span>24+ Actionable Production Guides</span>
              <span className="w-1 h-1 rounded-full bg-white/30" />
              <span className="text-[#FFC83D]">Free Creator Playbooks</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black font-heading text-white tracking-tight leading-[1.05] mb-6">
              The AI Cartoon Studio{" "}
              <span className="gradient-text-violet">Playbook</span>
            </h1>

            <p className="text-base sm:text-xl font-body text-white/60 max-w-2xl mx-auto leading-relaxed mb-10">
              Master character consistency, viral YouTube storytelling, multilingual lip-sync in 120+ languages, and channel monetization.
            </p>

            {/* Quick stats strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
              <div className="p-3 rounded-2xl border border-white/8 bg-white/[0.02]">
                <div className="text-lg font-black font-heading text-white">24+</div>
                <div className="text-[11px] text-white/40">In-Depth Guides</div>
              </div>
              <div className="p-3 rounded-2xl border border-white/8 bg-white/[0.02]">
                <div className="text-lg font-black font-heading gradient-text-violet">100K+</div>
                <div className="text-[11px] text-white/40">Words of Playbooks</div>
              </div>
              <div className="p-3 rounded-2xl border border-white/8 bg-white/[0.02]">
                <div className="text-lg font-black font-heading text-[#FFC83D]">120+</div>
                <div className="text-[11px] text-white/40">Languages Covered</div>
              </div>
              <div className="p-3 rounded-2xl border border-white/8 bg-white/[0.02]">
                <div className="text-lg font-black font-heading text-emerald-400">100%</div>
                <div className="text-[11px] text-white/40">Free to Read</div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Flagship Guide */}
        {featuredPost && (
          <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto mb-16">
            <Link
              href={`/blog/${featuredPost.slug}`}
              className="group block relative rounded-3xl border border-[#6C4DFF]/40 bg-gradient-to-br from-[#120e2e] via-[#0d0920] to-[#080612] p-8 sm:p-12 overflow-hidden shadow-[0_30px_90px_rgba(108,77,255,0.2)] hover:border-[#6C4DFF] transition-all duration-300 hover:-translate-y-1"
            >
              <div className="absolute top-0 right-0 w-96 h-96 bg-[#6C4DFF]/15 rounded-full blur-3xl pointer-events-none group-hover:bg-[#6C4DFF]/25 transition-all" />

              <div className="relative z-10 max-w-3xl">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-xs font-heading font-black uppercase tracking-widest px-3 py-1 rounded-full bg-[#FFC83D] text-black shadow-md">
                    ★ Featured Guide
                  </span>
                  <span className="text-xs font-heading font-bold text-[#a78bff]">
                    {featuredPost.category}
                  </span>
                  <span className="text-xs text-white/40 font-mono">
                    · {featuredPost.readTime}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-black font-heading text-white mb-4 group-hover:text-white transition-colors leading-tight">
                  {featuredPost.title}
                </h2>

                <p className="text-sm sm:text-base font-body text-white/60 leading-relaxed mb-6 line-clamp-3">
                  {featuredPost.excerpt}
                </p>

                <div className="inline-flex items-center gap-2 text-sm font-heading font-bold text-[#a78bff] group-hover:text-white transition-colors">
                  <span>Read complete guide</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Link>
          </section>
        )}

        {/* All Guides Catalog Section */}
        <section className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <BlogListClient posts={BLOG_POSTS} />
        </section>

        {/* Newsletter / CTA Banner at Bottom */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto text-center relative">
          <div className="p-8 sm:p-12 rounded-3xl border border-white/10 bg-gradient-to-b from-[#120e2e] to-[#080612] relative overflow-hidden shadow-2xl">
            <h3 className="text-2xl sm:text-4xl font-black font-heading text-white mb-3">
              Ready to Star Your Own Character?
            </h3>
            <p className="text-sm sm:text-base font-body text-white/60 max-w-xl mx-auto mb-8">
              Lock your character&apos;s face once and create hundreds of episodes with Sameface Studio.
            </p>
            <Link
              href="/signup"
              className="btn-enterprise inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#6C4DFF] to-[#8b6fff] hover:brightness-110 text-white font-heading font-black text-sm shadow-[0_0_24px_rgba(108,77,255,0.5)] cursor-pointer"
            >
              <span>Get 1,000 Free Video Credits 🚀</span>
            </Link>
          </div>
        </section>
      </main>
    </>
  );
}
