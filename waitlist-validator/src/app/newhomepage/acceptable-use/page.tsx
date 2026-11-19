import type { Metadata } from "next";
import MarketingLayout from "../components/MarketingLayout";
import LegalClient from "./AcceptableUseClient";

export const metadata = {
  title: "Acceptable Use Policy — Sameface AI Studio",
  description:
    "Our acceptable use policy defines the permitted and prohibited uses of Sameface AI Studio.",
  robots: { index: true, follow: true },
};

export default function AcceptableUsePage() {
  return (
    <MarketingLayout>
      <LegalClient
        title="Acceptable Use Policy"
        description="Our acceptable use policy defines the permitted and prohibited uses of Sameface AI Studio."
        contentKey="legal.acceptableUse"
      ></LegalClient>
    </MarketingLayout>
  );
}