import type { MetadataRoute } from "next";
import { MARKETING_ROUTES } from "../../../../config/marketing-routes";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://sameface.in";

  return {
    rules: {
      userAgent: "*",
      allow: [
        "/newhomepage",
        "/newhomepage/how-it-works",
        "/newhomepage/examples",
        "/newhomepage/pricing",
        "/newhomepage/faq",
        "/newhomepage/contact",
        "/newhomepage/terms",
        "/newhomepage/privacy",
        "/newhomepage/acceptable-use",
        "/newhomepage/refund-policy",
        "/newhomepage/cookies",
      ],
      disallow: [
        "/api/",
        "/_next/",
        "/static/",
        "/private/",
        "/auth/",
        "/dashboard/",
        "/app/",
        "/api/",
      ],
    },
    sitemap: "https://sameface.in/sitemap.xml",
    host: "https://sameface.in",
  };
}