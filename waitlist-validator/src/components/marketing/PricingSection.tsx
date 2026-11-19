"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PRICING_PLANS,
  CREDIT_PACKS,
  CREDIT_ECONOMY,
  IS_WAITLIST_MODE,
} from "@/config/sameface";

interface PricingSectionProps {
  showFullDetails?: boolean;
  forceLiveMode?: boolean;
}

export default function PricingSection({
  showFullDetails = false,
  forceLiveMode = false,
}: PricingSectionProps) {
  const [isYearly, setIsYearly] = useState(true);
  const isLive = forceLiveMode || !IS_WAITLIST_MODE;

  const getCtaLink = (planId: string) => {
    if (!isLive) return `/waitlist?plan=${planId}`;
    return `/signup?plan=${planId}`;
  };

  const getCtaText = (plan: (typeof PRICING_PLANS)[0]) => {
    if (!isLive) return plan.ctaTextWaitlist;
    if (plan.id === "free") return "Sign In & Get Free Generations";
    return plan.ctaTextLive;
  };

  return (
    <section id="pricing" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full bg-[#6C4DFF] opacity-[0.07] blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-[#FFC83D] opacity-[0.05] blur-[80px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10 font-heading font-bold text-xs text-[#FFC83D] mb-5">
            💎 Clear, Predictable Pricing
          </div>
          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight mb-4">
            Plans For Solo Animators{" "}
            <span className="gradient-text-violet">&amp; Studios</span>
          </h2>
          <p className="text-base sm:text-lg text-white/50 font-body leading-relaxed mb-8">
            Credit-based subscriptions designed for consistent episodic production. Prices in USD.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl border border-white/10 bg-white/[0.04] font-heading font-bold text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setIsYearly(false)}
              className={`px-5 py-2.5 rounded-xl transition-all cursor-pointer ${
                !isYearly
                  ? "bg-white text-[#0a0612] shadow-sm"
                  : "text-white/50 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setIsYearly(true)}
              className={`px-5 py-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
                isYearly
                  ? "bg-[#6C4DFF] text-white shadow-[0_0_20px_rgba(108,77,255,0.4)]"
                  : "text-white/50 hover:text-white"
              }`}
            >
              Yearly
              <span className="px-2 py-0.5 rounded-full bg-[#FFC83D] text-[#0a0612] text-[10px] font-black">
                SAVE 20%
              </span>
            </button>
          </div>
        </div>

        {/* Plans grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch mb-12">
          {PRICING_PLANS.map((plan) => {
            const price = isYearly ? plan.yearlyPriceUsdPerMonth : plan.monthlyPriceUsd;
            const isFeatured = plan.popular;

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl border flex flex-col justify-between p-6 transition-all duration-300 ${
                  isFeatured
                    ? "border-[#6C4DFF]/60 bg-[#6C4DFF]/10 shadow-[0_0_60px_rgba(108,77,255,0.25)] scale-[1.02]"
                    : "border-white/10 bg-[#0a0718] hover:border-white/20 hover:-translate-y-1"
                }`}
              >
                {isFeatured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-[#6C4DFF] text-white font-heading font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(108,77,255,0.5)]">
                    ★ {plan.badge}
                  </div>
                )}

                <div>
                  {!isFeatured && plan.badge && (
                    <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-[#a78bff] block mb-1">
                      {plan.badge}
                    </span>
                  )}

                  <h3 className="text-2xl font-black font-heading text-white mt-1 mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-xs font-body text-white/45 min-h-[36px] mb-5">
                    {plan.description}
                  </p>

                  {/* Price */}
                  <div className="flex items-baseline gap-1.5 mb-2 pb-5 border-b border-white/8">
                    <span className="text-4xl font-black font-heading text-white">
                      ${price}
                    </span>
                    <span className="text-xs text-white/40 font-heading">
                      {price === 0 ? "forever" : "/ month"}
                    </span>
                  </div>

                  {/* Credits pill */}
                  <div className="my-4 px-4 py-2.5 rounded-2xl border border-white/10 bg-white/[0.04] text-xs font-heading font-bold flex items-center justify-between">
                    <span className="text-white/50">⚡ Credits:</span>
                    <span className={isFeatured ? "text-[#FFC83D]" : "text-[#a78bff]"}>
                      {plan.creditsLabel}
                    </span>
                  </div>

                  {/* Feature list */}
                  <ul className="space-y-2.5 text-xs sm:text-sm font-body text-white/55 mb-8">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span
                          className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5"
                          style={{
                            background: isFeatured ? "rgba(108,77,255,0.3)" : "rgba(255,255,255,0.08)",
                            color: isFeatured ? "#a78bff" : "rgba(255,255,255,0.5)",
                          }}
                        >
                          ✓
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA */}
                <Link
                  href={getCtaLink(plan.id)}
                  className={`btn-enterprise w-full py-3 rounded-2xl font-heading font-bold text-xs sm:text-sm tracking-wide text-center flex items-center justify-center gap-2 transition-all ${
                    isFeatured
                      ? "bg-[#6C4DFF] hover:bg-[#7c5fff] text-white shadow-[0_0_24px_rgba(108,77,255,0.5)]"
                      : "border border-white/15 hover:bg-white/5 text-white/70 hover:text-white"
                  }`}
                >
                  <span>{getCtaText(plan)}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            );
          })}
        </div>

        {showFullDetails && (
          <>
            {/* Credit Economy */}
            <div className="rounded-3xl border border-white/10 bg-[#0a0718] p-6 sm:p-8 mb-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-5 border-b border-white/8">
                <div>
                  <span className="text-xs font-heading font-black uppercase tracking-widest text-[#a78bff] block mb-1">
                    Transparent Credit System
                  </span>
                  <h3 className="text-2xl font-black font-heading text-white">
                    What Does 1 Credit Buy?
                  </h3>
                </div>
                <p className="text-xs sm:text-sm font-body text-white/45 max-w-md">
                  {CREDIT_ECONOMY.explainerNote} Monthly plan credits reset every billing cycle (no rollover). Top-up packs never expire.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {CREDIT_ECONOMY.costs.map((item) => (
                  <div
                    key={item.action}
                    className="p-4 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="text-xl font-black font-heading text-[#FFC83D] mb-1">
                      {item.credits} Credits
                    </div>
                    <div className="text-xs font-body text-white font-bold leading-tight mb-1">
                      {item.action}
                    </div>
                    <div className="text-[10px] text-white/30 font-mono">
                      {item.unit}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top-up packs */}
            <div className="rounded-3xl border border-white/10 bg-[#0a0718] p-6 sm:p-8">
              <div className="mb-6">
                <span className="text-xs font-heading font-black uppercase tracking-widest text-[#FF5C93] block mb-1">
                  Need more juice?
                </span>
                <h3 className="text-xl sm:text-2xl font-black font-heading text-white">
                  Top-Up Credit Packs (Never Expire)
                </h3>
                <p className="text-xs sm:text-sm font-body text-white/45 mt-1">
                  Available to all active subscriber accounts whenever you have a busy animation launch.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {CREDIT_PACKS.map((pack) => (
                  <div
                    key={pack.id}
                    className="p-5 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-colors flex items-center justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-[#a78bff] block mb-1">
                        {pack.label}
                      </span>
                      <span className="text-xl font-black font-heading text-white">
                        {pack.credits.toLocaleString()} Credits
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black font-heading text-white block">
                        ${pack.priceUsd}
                      </span>
                      <span className="text-[10px] text-white/30 font-mono">One-time USD</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Legal and Billing Policy Note */}
            <div className="mt-8 p-4 rounded-2xl bg-white/[0.02] border border-white/8 text-center text-xs font-body text-white/50 max-w-2xl mx-auto space-y-1.5">
              <p>
                Renders cost credits. If a render fails due to a system error, credits are automatically refunded to your balance.
              </p>
              <p>
                Subscriptions renew automatically until cancelled. Prices exclude taxes where applicable [CONFIRM]. See our{" "}
                <Link href="/refund-policy" className="text-[#a78bff] hover:text-white underline">
                  Refund Policy
                </Link>{" "}
                and{" "}
                <Link href="/terms" className="text-[#a78bff] hover:text-white underline">
                  Terms of Service
                </Link>
                .
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
