import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BLOG_POSTS, getBlogPost, getAllBlogSlugs } from "@/data/blogPosts";
import { SAMEFACE_BRAND } from "@/config/sameface";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    return {
      title: "Article Not Found — SameFace AI",
    };
  }

  const url = `https://sameface.in/blog/${post.slug}`;

  return {
    title: post.metaTitle,
    description: post.description,
    keywords: post.tags,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: "article",
      publishedTime: post.publishedTime,
      modifiedTime: post.modifiedTime,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@samefaceai",
      creator: "@samefaceai",
      title: post.title,
      description: post.description,
      images: ["/og-image.png"],
    },
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const articleUrl = `https://sameface.in/blog/${post.slug}`;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    author: {
      "@type": "Organization",
      name: "SameFace AI Studio",
      url: "https://sameface.in",
    },
    publisher: {
      "@type": "Organization",
      name: "SameFace AI Studio",
      logo: {
        "@type": "ImageObject",
        url: "https://sameface.in/sameface-logo.png",
      },
    },
    datePublished: post.publishedTime,
    dateModified: post.modifiedTime,
    image: "https://sameface.in/og-image.png",
    url: articleUrl,
    mainEntityOfPage: articleUrl,
    keywords: post.tags.join(", "),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://sameface.in",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: "https://sameface.in/blog",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: articleUrl,
      },
    ],
  };

  const faqJsonLd = post.faqs && post.faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: post.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  } : null;

  // Get 3 related posts (excluding current)
  const relatedPosts = BLOG_POSTS.filter((p) => p.slug !== post.slug)
    .sort((a, b) => (a.category === post.category ? -1 : 1))
    .slice(0, 3);

  return (
    <>
      {/* Schema.org Article, Breadcrumb, FAQ JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <main className="min-h-screen bg-[#080612] text-white selection:bg-[#6C4DFF]/40 selection:text-white">
        {/* Navigation bar */}
        <header className="border-b border-white/8 sticky top-0 bg-[#080612]/80 backdrop-blur-xl z-40 px-4 sm:px-6 py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <Link href="/newhomepage" className="flex items-center gap-2.5 group">
              <div className="relative w-8 h-8 rounded-xl overflow-hidden flex items-center justify-center bg-[#6C4DFF] shadow-[0_0_15px_rgba(108,77,255,0.4)] group-hover:scale-105 transition-transform">
                <img
                  src={SAMEFACE_BRAND.logo}
                  alt={SAMEFACE_BRAND.name}
                  className="w-full h-full object-contain p-1"
                />
              </div>
              <span className="font-heading font-black text-base text-white tracking-tight">
                {SAMEFACE_BRAND.name}
              </span>
            </Link>

            <div className="flex items-center gap-3 text-xs font-heading font-bold">
              <Link
                href="/blog"
                className="text-white/60 hover:text-white transition-colors"
              >
                ← All Guides
              </Link>
              <Link
                href="/signup"
                className="btn-enterprise px-3.5 py-1.5 rounded-xl bg-[#6C4DFF] text-white hover:bg-[#7c5fff] shadow-[0_0_12px_rgba(108,77,255,0.4)] transition-all"
              >
                Start Free →
              </Link>
            </div>
          </div>
        </header>

        {/* Article Container */}
        <article className="max-w-4xl mx-auto px-4 py-12">
          {/* Breadcrumb pills */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-zinc-500 mb-6">
            <Link href="/" className="hover:text-zinc-300 transition-colors">Home</Link>
            <span>/</span>
            <Link href="/blog" className="hover:text-zinc-300 transition-colors">Blog</Link>
            <span>/</span>
            <span className="text-zinc-400 truncate max-w-[200px] sm:max-w-xs">{post.title}</span>
          </nav>

          {/* Header metadata */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/25">
                {post.category}
              </span>
              <span className="text-xs text-zinc-500">·</span>
              <span className="text-xs text-zinc-400">{post.readTime}</span>
              <span className="text-xs text-zinc-500">·</span>
              <span className="text-xs text-zinc-400">{post.date}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-[1.15] mb-6">
              {post.title}
            </h1>

            <p className="text-lg sm:text-xl text-zinc-300 leading-relaxed font-normal">
              {post.excerpt}
            </p>
          </div>

          {/* Key Takeaways Callout (AI Overview / Featured Snippet Box) */}
          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <div className="my-8 p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-zinc-950 to-zinc-950 border border-amber-400/30 shadow-lg shadow-amber-500/5">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm uppercase tracking-wider mb-3">
                <span>⚡</span> Key Takeaways (TL;DR)
              </div>
              <ul className="space-y-2.5 text-sm text-zinc-200">
                {post.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-amber-400 font-bold mt-0.5">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Article Body Sections */}
          <div className="space-y-12 text-zinc-300 leading-relaxed">
            {post.sections.map((section, sIdx) => (
              <section key={sIdx} className="space-y-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight pt-4 border-t border-zinc-900">
                  {section.heading}
                </h2>

                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-base sm:text-lg text-zinc-300 leading-relaxed">
                    {p}
                  </p>
                ))}

                {/* Subsections if present */}
                {section.subsections && section.subsections.length > 0 && (
                  <div className="space-y-6 pt-2">
                    {section.subsections.map((sub, subIdx) => (
                      <div key={subIdx} className="space-y-2">
                        <h3 className="text-xl font-semibold text-zinc-100">
                          {sub.title}
                        </h3>
                        {sub.content.map((sc, scIdx) => (
                          <p key={scIdx} className="text-zinc-300 text-base">
                            {sc}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                )}

                {/* Comparison Table */}
                {section.table && (
                  <div className="my-6 overflow-x-auto rounded-xl border border-zinc-800">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-zinc-900/80 text-white font-semibold border-b border-zinc-800">
                        <tr>
                          {section.table.headers.map((h, hIdx) => (
                            <th key={hIdx} className="p-3.5 whitespace-nowrap">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/60 bg-zinc-950/40">
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-zinc-900/30 transition-colors">
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="p-3.5 text-zinc-300 text-xs sm:text-sm">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Callout box */}
                {section.callout && (
                  <div className="my-6 p-5 rounded-xl bg-zinc-900/60 border border-amber-500/30 text-sm">
                    <div className="font-bold text-amber-300 mb-1 flex items-center gap-1.5">
                      <span>💡</span> {section.callout.title}
                    </div>
                    <p className="text-zinc-300">{section.callout.text}</p>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Tags */}
          <div className="my-10 pt-6 border-t border-zinc-900 flex flex-wrap gap-2">
            <span className="text-xs text-zinc-500 mr-2 self-center font-mono">Topics:</span>
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-3 py-1 rounded-full bg-zinc-900 text-zinc-300 border border-zinc-800"
              >
                #{tag}
              </span>
            ))}
          </div>

          {/* FAQ Accordion Section */}
          {post.faqs && post.faqs.length > 0 && (
            <section className="my-12 p-6 sm:p-8 rounded-2xl bg-zinc-950 border border-zinc-800">
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <span>❓</span> Frequently Asked Questions
              </h3>
              <div className="space-y-4">
                {post.faqs.map((faq, fIdx) => (
                  <div key={fIdx} className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
                    <div className="text-base font-semibold text-white mb-2">
                      {faq.question}
                    </div>
                    <p className="text-sm text-zinc-400 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* High-Converting CTA Box */}
          <div className="my-12 p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-indigo-500/10 border border-amber-400/40 text-center relative overflow-hidden">
            <div className="max-w-xl mx-auto space-y-4 relative z-10">
              <span className="text-3xl">🚀</span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                Ready to Build Your Cartoon Empire?
              </h3>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Join hundreds of Indian and global creators using SameFace AI to lock character consistency, generate 14+ Indic dialect voices, and auto-publish weekly episodes.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/#waitlist"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-sm transition-all hover:scale-105 shadow-lg shadow-amber-500/20"
                >
                  Claim Founder Pass (50% Off) →
                </Link>
                <Link
                  href="/about"
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm border border-zinc-700 transition-colors"
                >
                  Meet the Team
                </Link>
              </div>
            </div>
          </div>

          {/* Related Articles Grid */}
          <section className="my-14 pt-8 border-t border-zinc-900">
            <h3 className="text-xl font-bold text-white mb-6">Related Creator Guides</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.slug}
                  href={`/blog/${rp.slug}`}
                  className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 hover:border-amber-400/40 transition-all hover:-translate-y-1 block group"
                >
                  <div className="text-3xl mb-3">{rp.emoji}</div>
                  <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider mb-1">
                    {rp.category}
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 mb-2">
                    {rp.title}
                  </h4>
                  <p className="text-xs text-zinc-400 line-clamp-2 mb-3">
                    {rp.excerpt}
                  </p>
                  <div className="text-[11px] text-zinc-500 font-mono">
                    {rp.readTime}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>
    </>
  );
}
