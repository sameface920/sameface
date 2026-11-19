import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ShowcaseClient from "./ShowcaseClient";

export const metadata: Metadata = {
  title: "Sameface UI Primitives Showcase — Developer Only",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DesignSystemShowcasePage() {
  // Return 404 in production unless SHOWCASE_ENABLED is explicitly enabled for automated E2E tests
  if (process.env.NODE_ENV === "production" && process.env.SHOWCASE_ENABLED !== "true") {
    notFound();
  }

  return <ShowcaseClient />;
}
