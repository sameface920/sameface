"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { BlogPost } from "@/data/blogPosts";

interface Props {
  posts: BlogPost[];
}

const CATEGORIES = [
  "All",
  "Faceless YouTube",
  "Regional Languages",
  "AI Animation",
  "Monetization",
  "YouTube Automation",
  "Creator Guides",
] as const;

export default function BlogListClient({ posts }: Props) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory =
        activeCategory === "All" || post.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [posts, activeCategory, searchQuery]);

  return (
    <div>
      {/* Search and Category Filter Toolbar */}
      <div className="mb-12 space-y-5">
        <div className="relative max-w-2xl mx-auto">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search 24+ guides (e.g. Character Consistency, Hindi, Monetization, Lip-Sync, YouTube Shorts)..."
              className="w-full px-5 py-4 pl-12 rounded-2xl bg-[#0e0924]/80 border border-white/12 text-white placeholder-white/30 text-sm sm:text-base focus:outline-none focus:border-[#6C4DFF] focus:bg-[#0e0924] focus:shadow-[0_0_25px_rgba(108,77,255,0.25)] transition-all font-body"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-lg">
              🔍
            </span>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-heading font-bold text-white/50 hover:text-white px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 transition-all cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-heading font-bold transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#6C4DFF] text-white shadow-[0_0_20px_rgba(108,77,255,0.4)] scale-105"
                    : "bg-white/[0.04] text-white/60 hover:text-white border border-white/10 hover:border-white/20 hover:bg-white/[0.08]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/8 text-xs font-mono text-white/40">
        <div>
          Showing <span className="text-white font-bold">{filteredPosts.length}</span> of {posts.length} articles
        </div>
        {searchQuery && (
          <div className="text-[#FFC83D]">
            Filtered by &ldquo;{searchQuery}&rdquo;
          </div>
        )}
      </div>

      {/* Articles Grid */}
      {filteredPosts.length === 0 ? (
        <div className="p-16 text-center rounded-3xl bg-[#0d0920] border border-white/10 text-white/50 max-w-xl mx-auto shadow-2xl">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="text-xl font-heading font-bold text-white mb-2">No guides found</h3>
          <p className="text-sm font-body text-white/45 mb-6">
            We couldn&apos;t find anything matching &ldquo;{searchQuery}&rdquo;. Try another topic like &ldquo;Consistency&rdquo;, &ldquo;Shorts&rdquo;, or &ldquo;Script&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All");
            }}
            className="px-5 py-2.5 rounded-xl bg-[#6C4DFF] text-white text-xs font-heading font-bold shadow-md hover:brightness-110 transition cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group relative rounded-3xl border border-white/10 bg-[#0d0920] hover:border-[#6C4DFF]/50 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_30px_rgba(108,77,255,0.15)] flex flex-col justify-between p-6 sm:p-7 overflow-hidden cursor-pointer"
            >
              {/* Subtle top glow bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#6C4DFF]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div>
                {/* Header row: Emoji & Category badge */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-13 h-13 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-3xl group-hover:scale-110 group-hover:bg-[#6C4DFF]/20 group-hover:border-[#6C4DFF]/40 transition-all shadow-inner">
                    {post.emoji}
                  </div>
                  <span className="text-[10px] font-heading font-black uppercase tracking-wider px-3 py-1 rounded-full bg-[#6C4DFF]/15 text-[#a78bff] border border-[#6C4DFF]/30">
                    {post.category}
                  </span>
                </div>

                {/* Title */}
                <h2 className="text-lg sm:text-xl font-black font-heading text-white mb-3 group-hover:text-white transition-colors leading-snug">
                  {post.title}
                </h2>

                {/* Excerpt */}
                <p className="text-xs sm:text-sm font-body text-white/50 leading-relaxed line-clamp-3 mb-6">
                  {post.excerpt}
                </p>
              </div>

              <div>
                {/* Tag pills */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {post.tags.slice(0, 3).map((t) => (
                    <span
                      key={t}
                      className="text-[10px] px-2.5 py-1 rounded-lg bg-white/[0.04] text-white/45 border border-white/8 font-mono"
                    >
                      #{t}
                    </span>
                  ))}
                </div>

                {/* Footer metadata */}
                <div className="flex items-center justify-between text-xs text-white/40 pt-4 border-t border-white/8 font-mono">
                  <span>{post.readTime}</span>
                  <span className="text-[#a78bff] font-heading font-bold text-xs flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Read guide →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
