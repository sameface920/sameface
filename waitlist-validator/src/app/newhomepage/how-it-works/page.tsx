import type { Metadata } from "next";
import { MarketingLayout } from "../components/MarketingLayout";
import HowItWorksClient from "./HowItWorksClient";

export const metadata: Metadata = {
  title: "How It Works — Sameface AI Studio",
  description:
    "See how Sameface AI Studio works: from script to finished animated video in minutes. Lock character consistency, choose from 120+ languages, and publish to multiple platforms in one click.",
  robots: { index: true, follow: true },
};

export default function HowItWorksPage() {
  return (
    <MarketingLayout>
      <HowItWorksClient />
    </MarketingLayout>
  );
}