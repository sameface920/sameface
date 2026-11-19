"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SfLogo } from "@/components/sf/SfLogo";
import { getLaunchConfig } from "@/config/launch-client";

const EXAMPLES = [
  {
    id: "youtube-shorts",
    title: "YouTube Shorts Series",
    thumbnail: "📱",
    description: "Daily animated shorts with locked character consistency across 500+ episodes.",
    stats: "2.4M subscribers • 500+ eps",
    tags: ["YouTube Shorts", "Daily", "Character Lock"],
  },
  {
    id: "anime-series",
    title: "Japanese Anime Series",
    thumbnail: "🎌",
    description: "12-episode anime series with native Japanese lip-sync and cel-shaded style.",
    stats: "12 episodes • 4K 60fps",
    tags: ["Anime", "Japanese Dub", "Cel-Shaded"],
  },
  {
    id: "educational",
    title: "Educational Series",
    thumbnail: "📚",
    description: "Multilingual educational series for children, localized to 12+ languages with native lip-sync.",
    stats: "8 languages • 50 eps",
    tags: ["Educational", "Multi-language", "Kids"],
  },
  {
    id: "brand-mascot",
    title: "Brand Mascot Campaign",
    thumbnail: "🦊",
    description: "Brand mascot campaign across TikTok, Instagram Reels, and YouTube Shorts with 100% character consistency.",
    stats: "12M views • 6 platforms",
    tags: ["Brand Mascot", "Multi-platform", "Brand"],
  },
  {
    id: "gaming-cutscenes",
    title: "Gaming Cutscenes",
    thumbnail: "🎮",
    description: "In-game cinematic cutscenes with consistent character models across 50+ cutscenes.",
    stats: "50+ cutscenes • 4K 60fps",
    tags: ["Gaming", "Cutscenes", "4K"],
  },
  {
    id: "marketing-ads",
    title: "Marketing Ad Campaigns",
    thumbnail: "📺",
    description: "Series of localized video ads for global product launch across 8 languages with native lip-sync.",
    stats: "8 languages • 24 ads",
    tags: ["Marketing", "Localization", "Ads"],
  },
];

export default function ExamplesClient() {
  const config = getLaunchConfig();
  const waitlistMode = config.mode === "waitlist";

  return (
    <section className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
          Real Examples
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
          Real Creators. Real Results.
        </h2>
        <p className="text-sm sm:text-base text-sf-text-muted">
          See how creators and studios worldwide use Sameface to produce consistent, multilingual content at scale.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {EXAMPLES.map((example) => (
          <article
            key={example.id}
            className="p-6 rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-sm hover:shadow-sf-md transition-all"
          >
            <div className="flex items-start gap-4 mb-4">
              <span className="text-4xl">{example.thumbnail}</span>
              <div>
                <h3 className="text-lg font-bold font-sf-heading text-sf-text">{example.title}</h3>
                <p className="text-sm text-sf-text-muted mt-1">{example.description}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-sf-text-muted mb-4">
              {example.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-sf-pill bg-sf-bg-subtle border border-sf-border text-xs text-sf-text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center justify-between text-sm text-sf-text-muted">
              <span>{example.stats}</span>
              <Link
                href="#"
                className="text-sf-brand font-semibold text-sm hover:text-sf-brand-hover transition-colors"
              >
                View Case Study →
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-16 text-center">
        <a
          href="#studio"
          className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sf-lg bg-sf-brand hover:bg-sf-brand-hover text-sf-text-on-brand font-bold text-sm shadow-sf-md hover:scale-[1.02] transition-all"
        >
          Launch Interactive Studio
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
  };
}