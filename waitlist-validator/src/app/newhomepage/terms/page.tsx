import type { Metadata } from "next";
import MarketingLayout from "../components/MarketingLayout";
import LegalClient from "./TermsClient";

export const metadata = {
  title: "Terms of Service — Sameface AI Studio",
  description:
    "Our terms of service govern your use of Sameface AI Studio. Please read them carefully before using our services.",
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <MarketingLayout>
      <LegalClient
        title="Terms of Service"
        description="Our terms of service govern your use of Sameface AI Studio."
        contentKey="legal.terms"
      ></LegalClient>
    </MarketingLayout>
  );
}