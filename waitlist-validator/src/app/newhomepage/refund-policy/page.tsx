import type { Metadata } from "next";
import MarketingLayout from "../components/MarketingLayout";
import LegalClient from "./RefundPolicyClient";

export const metadata = {
  title: "Refund Policy — Sameface AI Studio",
  description:
    "Our refund policy explains the terms and conditions for refunds on Sameface AI Studio subscriptions and purchases.",
  robots: { index: true, follow: true },
};

export default function RefundPolicyPage() {
  return (
    <MarketingLayout>
      <LegalClient
        title="Refund Policy"
        description="Our refund policy explains the terms and conditions for refunds on Sameface AI Studio subscriptions and purchases."
        contentKey="legal.refundPolicy"
      ></LegalClient>
    </MarketingLayout>
  );
}