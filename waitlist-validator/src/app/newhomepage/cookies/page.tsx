import type { Metadata } from "next";
import MarketingLayout from "../components/MarketingLayout";
import LegalClient from "./CookiesClient";

export const metadata = {
  title: "Cookie Policy — Sameface AI Studio",
  description:
    "Our cookie policy explains how we use cookies and similar tracking technologies on Sameface AI Studio.",
  robots: { index: true, follow: true },
};

export default function CookiesPage() {
  return (
    <MarketingLayout>
      <LegalClient
        title="Cookie Policy"
        description="Our cookie policy explains how we use cookies and similar tracking technologies on Sameface AI Studio."
        contentKey="legal.cookies"
      ></LegalClient>
    </MarketingLayout>
  );
}