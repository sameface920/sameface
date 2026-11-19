"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SfLogo } from "@/components/sf/SfLogo";
import { getLaunchConfig } from "@/config/launch-client";
import styles from "./PricingClient.module.css";

const PLANS = [
  {
    id: "starter",
    name: "Free Starter",
    description: "Perfect for testing consistency and pilot episodes.",
    monthlyPrice: 0,
    annualPrice: 0,
    features: [
      { label: "50 Free video generation credits", included: true },
      { label: "1 Character DNA Lock slot", included: true },
      { label: "1080p Export with watermark", included: true },
      { label: "Community Discord support", included: true },
      { label: "Unlimited Character DNA Slots", included: false },
      { label: "4K 60fps Uncompressed Exports", included: false },
      { label: "120+ Global Language Lip-Sync", included: false },
      { label: "1-Click Multi-Channel Auto-Publish", included: false },
      { label: "100% Commercial IP Rights (No Watermark)", included: false },
    ],
    cta: { label: "Claim Free Generations", href: "/signup", variant: "outline" },
    highlighted: false,
  },
  {
    id: "creator",
    name: "Creator Pro",
    description: "For active YouTubers, Reels creators & studios.",
    monthlyPrice: 39,
    annualPrice: 29,
    features: [
      { label: "1,200 High-speed credits monthly", included: true },
      { label: "Unlimited Character DNA Lock slots", included: true },
      { label: "4K 60fps Uncompressed Exports", included: true },
      { label: "120+ Global Language Lip-Sync", included: true },
      { label: "1-Click Multi-Channel Auto-Publish", included: true },
      { label: "100% Commercial IP Rights (No Watermark)", included: true },
      { label: "Priority GPU rendering", included: true },
      { label: "Dedicated Discord support", included: true },
    ],
    cta: { label: "Upgrade to Pro", href: "/signup", variant: "primary" },
    highlighted: true,
  },
  {
    id: "studio",
    name: "Studio Enterprise",
    description: "For media agencies, TV networks & gaming brands.",
    monthlyPrice: 0,
    annualPrice: 0,
    features: [
      { label: "Dedicated GPU rendering clusters", included: true },
      { label: "Custom style LoRA training", included: true },
      { label: "High-throughput REST & WebSocket APIs", included: true },
      { label: "Dedicated Slack channel & 24/7 SLA", included: true },
      { label: "Custom style LoRA training", included: true },
      { label: "On-premise deployment option", included: true },
      { label: "SOC 2 compliance & audit logs", included: true },
      { label: "Dedicated solutions engineer", included: true },
    ],
    cta: { label: "Contact Enterprise", href: "mailto:enterprise@sameface.in", variant: "outline" },
    highlighted: false,
  },
];

export default function PricingClient() {
  const [annualBilling, setAnnualBilling] = useState(true);
  const config = getLaunchConfig();

  return (
    <section id="pricing" className="relative z-10 px-4 sm:px-6 lg:px-8 py-20 border-t border-sf-border bg-sf-bg-subtle">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold font-sf-mono uppercase tracking-wider text-sf-brand px-3 py-1 rounded-sf-pill bg-sf-brand-subtle border border-sf-brand/20">
            Creator Plans
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold font-sf-heading text-sf-text mt-3 mb-2 tracking-tight">
            Transparent Pricing. Cancel Anytime.
          </h2>
          <p className="text-sm text-sf-text-muted">
            Start with free generations upon sign up. Upgrade when you need uncompressed 4K and auto-publishing.
          </p>

          {/* Monthly / Annual Toggle */}
          <div className="inline-flex items-center gap-3 p-1 rounded-sf-pill border border-sf-border bg-sf-surface mt-6 text-xs font-semibold">
            <button
              onClick={() => setAnnualBilling(false)}
              className={`px-3 py-1 rounded-sf-pill transition-colors ${
                !annualBilling ? "bg-sf-brand text-sf-text-on-brand shadow-sf-sm" : "text-sf-text-muted hover:text-sf-text"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnualBilling(true)}
              className={`px-3 py-1 rounded-sf-pill transition-colors ${
                annualBilling ? "bg-sf-brand text-sf-text-on-brand shadow-sf-sm" : "text-sf-text-muted hover:text-sf-text"
              }`}
            >
              Annual <span className="text-sf-accent font-bold">(Save 20%)</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PLANS.map((plan) => (
            <article
              key={plan.id}
              className={`p-8 rounded-sf-xl border border-sf-border bg-sf-surface shadow-sf-sm flex flex-col justify-between ${
                plan.highlighted ? "border-2 border-sf-brand bg-sf-brand-subtle shadow-sf-lg relative -translate-y-1" : ""
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-sf-pill bg-sf-brand text-sf-text-on-brand text-[10px] font-bold font-sf-mono uppercase tracking-wider">
                  Most Popular
                </div>
              )}

              <div>
                <h3 className="text-lg font-bold font-sf-heading text-sf-text">{plan.name}</h3>
                <p className="text-xs text-sf-text-muted mt-1 mb-6">{plan.description}</p>
                <div className="text-3xl font-extrabold font-sf-heading text-sf-text mb-6">
                  {annualBilling ? `$${plan.annualPrice}` : `$${plan.monthlyPrice}`}{" "}
                  <span className="text-xs font-normal text-sf-text-muted">/ month</span>
                </div>
              </div>

              <ul className="space-y-3 text-xs text-sf-text-muted mb-6">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className={`text-sf-success font-bold ${
                      feature.included ? "text-sf-success" : "text-sf-text-muted"
                    }`}>
                      {feature.included ? "✓" : "✕"}
                    </span>
                    <span className={`text-xs ${
                      feature.included ? "text-sf-text" : "text-sf-text-muted"
                    }`}>
                      {feature.label}
                    </span>
                  </li>
                ))}
              </ul>
              </div>

              <Link
                href={plan.cta.href}
                className={`mt-8 block text-center py-2.5 px-4 rounded-sf-md font-bold text-xs shadow-sf-sm transition-all ${
                  plan.cta.variant === "primary"
                    ? "bg-sf-brand hover:bg-sf-brand-hover text-sf-text-on-brand font-bold text-xs shadow-sf-sm"
                    : plan.cta.variant === "outline"
                    ? "py-2.5 px-4 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-bold text-xs shadow-sf-sm transition-all"
                    : "py-2.5 px-4 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-bold text-xs shadow-sf-sm transition-all"
                }`}
              >
                {plan.cta.label}
              </Link>
            </article>
          ))}
        </div>

        {/* FAQ Link */}
        <div className="mt-16 text-center">
          <Link
            href="/newhomepage/faq"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-sf-md border border-sf-border bg-sf-surface hover:bg-sf-bg-subtle text-sf-text font-medium text-sm transition-colors"
          >
            View all FAQs
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
  };
}