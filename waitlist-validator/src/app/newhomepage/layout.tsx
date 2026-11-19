import React from "react";
import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { cookies } from "next/headers";
import "../../../styles/sf-tokens.css";
import SfThemeScope from "@/components/sf/SfThemeScope";
import type { SfThemeMode } from "../../../tokens/types";
import { MarketingLayout } from "./components/MarketingLayout";
import NewHomePageClient from "./NewHomePageClient";

/**
 * src/app/newhomepage/layout.tsx
 *
 * Dedicated layout for the /newhomepage route and its nested route group.
 *
 * Scoping Guarantee:
 * - Next.js Google Fonts (Fredoka, Nunito) loaded exclusively here.
 * - Design tokens stylesheet (styles/sf-tokens.css) imported exclusively here.
 * - The live waitlist page (/waitlist, /) does NOT load or evaluate these assets.
 */

const sfFredoka = Fredoka({
  variable: "--sf-font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const sfNunito = Nunito({
  variable: "--sf-font-nunito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0C1C" },
  ],
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  title: "Sameface AI Studio — Consistent Cartoon Video Creator",
  description:
    "Design cartoon characters with locked facial geometry, 14+ Indian language lip-sync, and one-click multi-channel publishing. Sign in to start generating for free.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Sameface AI Studio — Consistent Cartoon Video Creator",
    description:
      "Design cartoon characters with locked facial geometry, 14+ Indian language lip-sync, 1-click multi-channel publishing. Sign in to start generating for free.",
    type: "website",
    url: "https://sameface.in/newhomepage",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Sameface AI — Consistent Cartoon Video Maker" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@samefaceai",
    creator: "@samefaceai",
    title: "Sameface AI Studio — Consistent Cartoon Video Creator",
    description:
      "Design cartoon characters with locked facial geometry, 14+ Indian language lip-sync, 1-click multi-channel publishing. Sign in to start generating for free.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: {
    canonical: "https://sameface.in/newhomepage",
    languages: {
      "en-US": "https://sameface.in/newhomepage",
      "en-GB": "https://sameface.in/en-GB/newhomepage",
      "en-IN": "https://sameface.in/en-IN/newhomepage",
      "es-ES": "https://sameface.in/es-ES/newhomepage",
      "es-MX": "https://sameface.in/es-MX/newhomepage",
      "hi-IN": "https://sameface.in/hi-IN/newhomepage",
      "ta-IN": "https://sameface.in/ta-IN/newhomepage",
      "te-IN": "https://sameface.in/te-IN/newhomepage",
      "bn-IN": "https://sameface.in/bn-IN/newhomepage",
      "mr-IN": "https://sameface.in/mr-IN/newhomepage",
      "pa-IN": "https://sameface.in/pa-IN/newhomepage",
      "gu-IN": "https://sameface.in/gu-IN/newhomepage",
      "kn-IN": "https://sameface.in/kn-IN/newhomepage",
      "ml-IN": "https://sameface.in/ml-IN/newhomepage",
      "or-IN": "https://sameface.in/or-IN/newhomepage",
      "as-IN": "https://sameface.in/as-IN/newhomepage",
      "zh-CN": "https://sameface.in/zh-CN/newhomepage",
      "zh-TW": "https://sameface.in/zh-TW/newhomepage",
      "ja-JP": "https://sameface.in/ja-JP/newhomepage",
      "ko-KR": "https://sameface.in/ko-KR/newhomepage",
      "de-DE": "https://sameface.in/de-DE/newhomepage",
      "fr-FR": "https://sameface.in/fr-FR/newhomepage",
      "pt-BR": "https://sameface.in/pt-BR/newhomepage",
      "pt-PT": "https://sameface.in/pt-PT/newhomepage",
      "it-IT": "https://sameface.in/it-IT/newhomepage",
      "ru-RU": "https://sameface.in/ru-RU/newhomepage",
      "ar-SA": "https://sameface.in/ar-SA/newhomepage",
      "tr-TR": "https://sameface.in/tr-TR/newhomepage",
      "vi-VN": "https://sameface.in/vi-VN/newhomepage",
      "id-ID": "https://sameface.in/id-ID/newhomepage",
      "th-TH": "https://sameface.in/th-TH/newhomepage",
      "x-default": "https://sameface.in/newhomepage",
    },
  };

const sfFredoka = Fredoka({
  variable: "--sf-font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const sfNunito = Nunito({
  variable: "--sf-font-nunito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0C1C" },
  ],
  colorScheme: "light dark",
};

import { MarketingLayout } from "./components/MarketingLayout";
import NewHomePageClient from "./NewHomePageClient";

export default async function NewHomepageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
      </head>
      <body className={`${sfFredoka.variable} ${sfNunito.variable}`}>
        <MarketingLayout>
          <NewHomePageClient />
        </MarketingLayout>
      </body>
    </html>
  );
}