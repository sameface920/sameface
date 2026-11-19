import type { Metadata } from "next";
import { MarketingLayout } from "../components/MarketingLayout";
import LegalClient from "./PrivacyClient";

export const metadata = {
  title: "Privacy Policy — Sameface AI Studio",
  description:
    "Our privacy policy explains how we collect, use, and protect your personal information when you use Sameface AI Studio.",
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <MarketingLayout>
      <LegalClient
        title="Privacy Policy"
        description="Our privacy policy explains how we collect, use, and protect your personal information."
        contentKey="legal.privacy"
      />
    </MarketingLayout>
  );
}