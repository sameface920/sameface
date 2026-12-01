import type { Metadata } from "next";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import PricingSection from "@/components/marketing/PricingSection";
import ComparisonTable from "@/components/marketing/ComparisonTable";
import FaqAccordion from "@/components/marketing/FaqAccordion";
import { SAMEFACE_BRAND } from "@/config/sameface";

export const metadata: Metadata = {
  title: "Pricing & Credit Plans — Sameface Cartoon Studio",
  description:
    "Transparent credit-based plans for cartoon animators. Free trial, Creator, Pro, and Studio tiers. Prices in USD with no hidden fees.",
  alternates: { canonical: `${SAMEFACE_BRAND.url}/pricing` },
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#FFFDF8] dark:bg-[#0E0C1C] text-[#1F1B3A] dark:text-zinc-100 transition-colors">
      <SiteHeader />

      <main className="pt-8">
        {/* Main Pricing Cards, Credit Economy Explainer & Top-up Packs */}
        <PricingSection showFullDetails={true} />

        {/* Detailed Feature Comparison */}
        <ComparisonTable />

        {/* Pricing FAQs */}
        <FaqAccordion />
      </main>

      <SiteFooter />
    </div>
  );
}
