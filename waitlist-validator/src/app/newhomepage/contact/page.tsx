import type { Metadata } from "next";
import { MarketingLayout } from "../components/MarketingLayout";
import ContactClient from "./ContactClient";

export const metadata = {
  title: "Contact — Sameface AI Studio",
  description:
    "Get in touch with Sameface AI Studio. Sales inquiries, enterprise partnerships, support, and press inquiries.",
  robots: { index: true, follow: true },
};

export default function ContactPage() {
  return (
    <MarketingLayout>
      <ContactClient />
    </MarketingLayout>
  );
}