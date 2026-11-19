import type { Metadata } from "next";
import { MarketingLayout } from "../components/MarketingLayout";
import PricingClient from "./PricingClient";

export const metadata = {
  title: "Pricing — Sameface AI Studio",
  description:
    "Transparent pricing for Sameface AI Studio. Start free, upgrade for 4K exports, auto-publishing, and enterprise features. Cancel anytime.",
  robots: { index: true, follow: true },
};

export default function PricingPage() {
  return (
    <MarketingLayout>
      <PricingClient />
    </MarketingLayout>
  );
}