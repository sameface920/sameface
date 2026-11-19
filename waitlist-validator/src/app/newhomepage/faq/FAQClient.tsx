"use client";

import React, { useState } from "react";
import { getLaunchConfig } from "@/config/launch-client";
import styles from "./FAQClient.module.css";

const FAQ_ITEMS = [
  {
    q: "How does Sameface guarantee zero character facial drift across multiple episodes?",
    a: "Unlike typical diffusion tools that hallucinate random features on every generation, Sameface uses our proprietary Character DNA Lock™ engine. We extract high-density latent keypoint geometry, skin undertones, hair volume, and clothing signatures into a persistent cryptographic anchor. You can place your character in outer space, a cyberpunk city, or an underwater reef — the face remains 100% identical.",
  },
  {
    q: "Is Sameface designed for global creators and enterprise international teams?",
    a: "Yes. Sameface was built for the worldwide market from day one. Our voice and lip-sync engine supports over 120 global languages and regional dialects, including English, Spanish, Japanese, French, German, Mandarin, Portuguese, Hindi, Arabic, Korean, and dozens more. The engine matches micro-phonemes and facial muscle contractions for indistinguishable native lip sync.",
  },
  {
    q: "Can I export in 4K resolution and multiple aspect ratios?",
    a: "Absolutely. Sameface outputs broadcast-ready 4K 60fps video. You can toggle between 9:16 vertical (for YouTube Shorts, Instagram Reels, and TikTok), 16:9 widescreen (for YouTube long-form, television, and cinema), and 1:1 square with a single click — no manual cropping or re-rendering needed.",
  },
  {
    q: "Do I own 100% of the commercial intellectual property (IP) of my characters?",
    a: "Yes, 100%. All video, audio, character weights, and scripts generated on Sameface are exclusively owned by you for unlimited commercial monetization, licensing, and broadcast worldwide. Furthermore, we never use your private character assets or screenplay prompts to train public AI foundation models.",
  },
  {
    q: "Do you offer developer APIs and webhook integrations for enterprise pipelines?",
    a: "Yes. Our enterprise tier includes high-throughput REST and WebSocket APIs, webhooks for render completions, Python and Node.js SDKs, and automated publishing connectors for YouTube Data API v3, TikTok API, and Meta Graph API.",
  },
  {
    q: "What happens if I cancel my subscription?",
    a: "You retain 100% ownership of all characters, videos, and assets created during your subscription. You can export all assets and character weights at any time. Your projects remain accessible for 90 days after cancellation for easy reactivation.",
  },
  {
    q: "How does Sameface handle different art styles and character designs?",
    a: "Sameface supports 6 artistic style presets out of the box (Pixar 3D CGI, Japanese Shonen Anime, Ghibli Watercolor, Modern Marvel Comic, Claymation Stop-Motion, and Flat Vector). Enterprise customers can train custom style LoRAs on their proprietary art assets for unlimited style consistency.",
  },
  {
    q: "What's the turnaround time for a 60-second episode?",
    a: "Sub-90 seconds for 4K 60fps rendering with our GPU clusters. The autonomous script-to-screen engine handles scene decomposition, character layout, voice casting, rendering, and multi-platform publishing autonomously.",
  },
  {
    q: "Can I use Sameface for commercial projects and client work?",
    a: "Yes. All plans include 100% commercial IP rights. You own everything you create — videos, characters, scripts, and audio. No watermarks, no royalties, no revenue sharing. Full commercial license included in every tier.",
  },
  {
    q: "What languages and dialects does Sameface support for lip-sync?",
    a: "Sameface supports 120+ languages and regional dialects with native phoneme-to-viseme mapping. Major languages include English (US/UK/AU), Spanish (ES/MX), French (FR/CA), German, Italian, Portuguese (PT/BR), Japanese, Korean, Mandarin (CN/TW), Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Punjabi, Arabic, Turkish, Vietnamese, Thai, Indonesian, and dozens of regional dialects with native phoneme mapping.",
  },
];

export default function FAQClient() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);
  const config = getLaunchConfig();

  return (
    <section id="faq" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-extrabold font-sf-heading text-sf-text tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="text-xs text-sf-text-muted mt-2">
          Everything you need to know about character consistency, languages, pricing, IP rights, and more.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, idx) => (
          <div
            key={idx}
            className="rounded-sf-lg border border-sf-border bg-sf-surface px-5 transition-colors"
          >
            <button
              onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
              className="w-full py-4 text-left flex items-center justify-between gap-4 font-semibold text-sf-text hover:text-sf-brand transition-colors cursor-pointer text-sm"
            >
              <span>{item.q}</span>
              <span className="text-sf-text-muted text-base font-bold">
                {openIndex === idx ? "−" : "+"}
              </span>
            </button>
            {openIndex === idx && (
              <div className="pb-4 text-xs text-sf-text-muted leading-relaxed border-t border-sf-border pt-3">
                {item.a}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
  };
}