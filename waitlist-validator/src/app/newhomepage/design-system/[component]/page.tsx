import { notFound } from "next/navigation";
import type { Metadata } from "next";
import HarnessClient from "./HarnessClient";

export const dynamic = "force-dynamic";

const AVAILABLE_COMPONENTS = [
  "button",
  "input",
  "select",
  "dialog",
  "toast",
  "tabs",
  "skeleton",
  "form-field",
];

export const metadata: Metadata = {
  title: "Sameface UI Component Harness — Developer Only",
  robots: {
    index: false,
    follow: false,
  },
};

interface PageProps {
  params: Promise<{ component: string }>;
  searchParams: Promise<{
    theme?: string;
    dir?: string;
    motion?: string;
    forcedColors?: string;
    story?: string;
  }>;
}

export default async function ComponentHarnessPage({ params, searchParams }: PageProps) {
  // Return 404 in production unless SHOWCASE_ENABLED is explicitly enabled for automated E2E tests
  if (process.env.NODE_ENV === "production" && process.env.SHOWCASE_ENABLED !== "true") {
    notFound();
  }

  const { component } = await params;
  const query = await searchParams;

  if (!AVAILABLE_COMPONENTS.includes(component.toLowerCase())) {
    notFound();
  }

  return (
    <HarnessClient
      component={component.toLowerCase()}
      initialTheme={(query.theme as any) || "light"}
      initialDir={(query.dir as any) || "ltr"}
      initialMotion={query.motion === "reduced"}
      initialForcedColors={query.forcedColors === "active"}
      targetStory={query.story}
    />
  );
}
