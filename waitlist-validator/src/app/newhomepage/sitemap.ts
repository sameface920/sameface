import type { MetadataRoute } from "next";
import { MARKETING_ROUTES } from "../../../../config/marketing-routes";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://sameface.in";

  const routes = [
    { url: `${new URL(MARKETING_ROUTES.home, "https://sameface.in").href}`, changeFrequency: "daily" as const, priority: 1.0 },
    { url: `${new URL(MARKETING_ROUTES.howItWorks, "https://sameface.in").href}`, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${new URL(MARKETING_ROUTES.examples, "https://sameface.in").href}`, changeFrequency: "weekly" as const, priority: 0.7 },
    { url: `${new URL(MARKETING_ROUTES.pricing, "https://sameface.in").href}`, changeFrequency: "weekly" as const, priority: 0.8 },
    { url: `${new URL(MARKETING_ROUTES.faq, "https://sameface.in").href}`, changeFrequency: "monthly" as const, priority: 0.6 },
    { url: `${new URL(MARKETING_ROUTES.contact, "https://sameface.in").href}`, changeFrequency: "monthly" as const, priority: 0.5 },
    { url: `${new URL(MARKETING_ROUTES.terms, "https://sameface.in").href}`, changeFrequency: "yearly" as const, priority: 0.3 },
    { url: `${new URL(MARKETING_ROUTES.privacy, "https://sameface.in").href}`, changeFrequency: "yearly" as const, priority: 0.3 },
    { url: `${new URL(MARKETING_ROUTES.acceptableUse, "https://sameface.in").href}`, changeFrequency: "yearly" as const, priority: 0.3 },
    { url: `${new URL(MARKETING_ROUTES.refundPolicy, "https://sameface.in").href}`, changeFrequency: "yearly" as const, priority: 0.3 },
    { url: `${new URL(MARKETING_ROUTES.cookies, "https://sameface.in").href}`, changeFrequency: "yearly" as const, priority: 0.3 },
  ];

  const now = new Date().toISOString();

  return routes.map((route) => ({
    url: route.url,
    lastModified: new Date(),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}