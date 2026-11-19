import type { Metadata } from "next";
import { MarketingLayout } from "../components/MarketingLayout";
import ExamplesClient from "./ExamplesClient";

export const metadata = {
  title: "Examples — Sameface AI Studio",
  description:
    "Explore real-world examples of Sameface AI Studio in action. See how creators worldwide use Character DNA Lock™ to build consistent cartoon series.",
  robots: { index: true, follow: true },
};

export default function ExamplesPage() {
  return (
    <MarketingLayout>
      <ExamplesClient />
    </MarketingLayout>
  );
}