import type { Metadata } from "next";
import SiteHeader from "@/components/marketing/SiteHeader";
import SiteFooter from "@/components/marketing/SiteFooter";
import HowItWorksSteps from "@/components/marketing/HowItWorksSteps";
import CastSection from "@/components/marketing/CastSection";
import ComparisonTable from "@/components/marketing/ComparisonTable";
import PromptBox from "@/components/marketing/PromptBox";
import { SAMEFACE_BRAND } from "@/config/sameface";

export const metadata: Metadata = {
  title: "How Sameface Works — Character Lock & Cartoon Pipeline",
  description:
    "Learn how Sameface locks your cartoon mascot's facial geometry and automates multi-scene series production from script to final export.",
  alternates: { canonical: `${SAMEFACE_BRAND.url}/how-it-works` },
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#FFFDF8] dark:bg-[#0E0C1C] text-[#1F1B3A] dark:text-zinc-100 transition-colors">
      <SiteHeader />

      <main className="pt-8">
        {/* Step-by-step pipeline */}
        <HowItWorksSteps />

        {/* Detailed Character Lock Anatomy */}
        <CastSection />

        {/* Comparison table */}
        <ComparisonTable />

        {/* Bottom CTA with Prompt Box */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-black font-heading text-[#1F1B3A] dark:text-white mb-3">
            Ready To Create Your First Locked Character?
          </h2>
          <p className="text-sm font-body text-[#1F1B3A]/70 dark:text-zinc-300 mb-8">
            Type your character premise or episode concept below.
          </p>
          <PromptBox initialPrompt="A courageous astronaut rabbit navigates an asteroid belt made of giant glowing carrots..." />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
