"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { SfLogo } from "@/components/sf/SfLogo";
import { getLaunchConfig } from "@/config/launch-client";
import styles from "./HowItWorksClient.module.css";

interface Step {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const STEPS: Step[] = [
  {
    number: "01",
    title: "Describe Your Vision",
    description:
      "Write a script, paste a blog post, or describe your concept in plain language. Our AI director analyzes the narrative arc, character arcs, and emotional beats.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M4 19.5A8.5 8.5 0 0 1 10.5 14.5 4.5 4.5 0 0 1 13 14.5 6.5 6.5 0 0 1 16 10.5 10.5 10.5 0 0 1 19.5 15.5A10.5 10.5 0 0 1 4 19.5z" />
        <path d="M8 10h.01M14 10h.01M7 17h10" strokeWidth="2" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Character DNA Lock",
    description:
      "Our Character DNA Lock™ engine extracts your character's facial geometry, skin undertones, hair physics, and wardrobe signatures into a cryptographic seed. The face stays identical across every scene, angle, and lighting condition.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 22c5.523 0 18-4.477 10-10S17 2 12 2 2 10.5 2 10.5s5.477 10 10 10c0 2.76 1.8 5.11 4.5 9.5-.2.24-.2.44-.2.67s.2.43.2.67C13.5 20.87 7.22 19.13 7 16.5c-.2-.24-.2-.44-.2-.67s.2-.43.2-.67C7 8.87 16.5 4.13 14 10.5c.2.24.2.44.2.67s-.2.43-.2.67z" />
        <path d="M12 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" strokeWidth="2" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Cinematic Director AI",
    description:
      "Our Virtual Director plans every shot: camera rig, lighting rig, lens focal length, and movement choreography. Select from Dolly, Crane, 3D Orbit, Dutch Angle, and variable focal lengths (18mm–85mm anamorphic).",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M7 8h10M5 12h14M7 16h10" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 4v16" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    number: "04",
    title: "120+ Language Lip-Sync",
    description:
      "Generate once, broadcast worldwide. Native phoneme-to-viseme lip synchronization across 120+ languages and dialects including English, Spanish, Japanese, French, German, Mandarin, Hindi, Arabic, Korean, and dozens more.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5" />
      </svg>
    ),
  },
  {
    number: "05",
    title: "One-Click Multi-Platform Publish",
    description:
      "Connect your YouTube, TikTok, Instagram, Facebook, LinkedIn, and X accounts. Auto-generate viral titles, localized hashtags, animated thumbnails, and schedule distribution globally with one click.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" strokeWidth="2" />
        <path d="M2 12h20M12 2v20" strokeWidth="2" />
      </svg>
    ),
  },
  {
    number: "06",
    title: "Enterprise-Grade Security",
    description:
      "Air-gapped IP security with C2PA provenance. Your proprietary characters and scripts never train public models. Cryptographic seeds, C2PA authenticity provenance, and full commercial IP ownership.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M12 11V7" strokeWidth="2" strokeLinecap="round" />
        <path d="M15 7h4" strokeWidth="2" strokeLinecap="round" />
        <path d="M9 7h4" strokeWidth="2" strokeLinecap="round" />
        <path d="M9 16h12" strokeWidth="2" />
        <path d="M9 16v6" />
        <path d="M20 16v6" />
        <path d="M4 16v6" />
      </svg>
    ),
  },
];

export default function HowItWorksClient() {
  const [activeIndex, setActiveIndex] = useState(0);
  const config = getLaunchConfig();

  return (
    <section id="how-it-works" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 max-w-7xl mx-auto">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
          How It Works
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
          From Script to Screen in Minutes
        </h2>
        <p className="text-sm sm:text-base text-sf-text-muted">
          The only animation system built from the ground up to eliminate facial drift and automate multi-channel broadcasting.
        </p>
      </div>

      <div className="space-y-8">
        {STEPS.map((step, idx) => (
          <div
            key={step.number}
            className={`relative flex flex-col md:flex-row gap-8 items-start p-6 rounded-sf-xl border border-sf-border bg-sf-surface transition-all duration-300 ${
              activeIndex === idx
                ? "ring-2 ring-sf-brand ring-offset-2 ring-offset-sf-surface shadow-sf-lg"
                : "hover:shadow-sf-md hover:border-sf-brand/50"
            }`}
            onMouseEnter={() => setActiveIndex(idx)}
            onMouseLeave={() => setActiveIndex(-1)}
          >
            <div className="flex-shrink-0 flex items-center justify-center w-16 h-16 rounded-sf-xl bg-sf-brand-subtle border border-sf-brand/20 text-sf-brand">
              {step.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl font-extrabold font-sf-mono text-sf-brand">
                  {step.number}
                </span>
                <h3 className="text-xl font-bold font-sf-heading text-sf-text">
                  {step.title}
                </h3>
              </div>
              <p className="text-sm text-sf-text-muted leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link
            href="#studio"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sf-lg bg-sf-brand hover:bg-sf-brand-hover text-sf-text-on-brand font-bold text-sm shadow-sf-md hover:scale-[1.02] transition-all"
          >
            Launch Interactive Studio
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live' ? 'live' : 'waitlist',
  };
}