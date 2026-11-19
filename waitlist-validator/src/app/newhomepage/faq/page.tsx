import type { Metadata } from "next";
import { MarketingLayout } from "../components/MarketingLayout";
import FAQClient from "./FAQClient";

export const metadata = {
  title: "FAQ — Sameface AI Studio",
  description:
    "Frequently asked questions about Sameface AI Studio. Learn about character consistency, languages, pricing, IP rights, and more.",
  robots: { index: true, follow: true },
};

export default function FAQPage() {
  return (
    <MarketingLayout>
      <FAQClient />
    </MarketingLayout>
  );
}