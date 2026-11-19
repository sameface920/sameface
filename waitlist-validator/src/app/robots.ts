import { MetadataRoute } from "next";

const BASE_URL = "https://sameface.in";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/app", "/app/", "/api/", "/_next/", "/.well-known/security.txt"],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/admin", "/admin/", "/app", "/app/", "/api/", "/.well-known/security.txt"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
    host: BASE_URL,
  };
}
