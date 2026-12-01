import { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/data/blogPosts";

const BASE_URL = "https://sameface.in";

/**
 * Explicit exclusion list: endpoints and sensitive paths that must never appear in sitemaps.
 */
export const SITEMAP_EXCLUSIONS = [
  "/.well-known/security.txt",
  "/api/csp-report",
  "/admin",
  "/app",
  "/auth",
  "/api",
] as const;

// Programmatic page configurations
const LANG_DATA = [
  "english", "spanish", "hindi", "mandarin", "arabic", "portuguese",
  "bengali", "russian", "japanese", "german", "korean", "french",
  "tamil", "telugu", "marathi", "urdu", "vietnamese", "turkish",
  "italian", "gujarati", "polish", "ukrainian", "kannada", "malayalam",
  "oriya", "punjabi", "assamese", "thai", "indonesian", "hebrew", "dutch",
] as const;

const FORMAT_DATA = [
  "shorts", "reels", "tiktok", "youtube", "facebook", "linkedin",
] as const;

function generateProgrammaticEntries(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const lang of LANG_DATA) {
    for (const format of FORMAT_DATA) {
      entries.push({
        url: `${BASE_URL}/${lang}-cartoon-${format}`,
        lastModified: new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      });
    }
  }
  return entries;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const blogEntries: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.modifiedTime || "2026-10-14"),
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  const programmaticEntries = generateProgrammaticEntries();

  return [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    // High-priority landing pages (global SEO)
    {
      url: `${BASE_URL}/ai-video-generator`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/ai-animation`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/cartoon-video-generator`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/video-maker-ai`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/ai-cartoon-generator`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    // Core pages
    {
      url: `${BASE_URL}/how-it-works`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/examples`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${BASE_URL}/pricing`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/waitlist`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.85,
    },
    ...blogEntries,
    // Programmatic language/format pages (186 pages)
    ...programmaticEntries,
    {
      url: `${BASE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/acceptable-use`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/refund-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/cookies`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/legal`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
