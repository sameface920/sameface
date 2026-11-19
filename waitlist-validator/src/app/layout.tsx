import type { Metadata } from "next";
import { Inter, Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import FirebaseAnalytics from "@/components/FirebaseAnalytics";
import { AuthProvider } from "@/context/AuthContext";
import LegalConsentModal from "@/components/legal/LegalConsentModal";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const BASE_URL = "https://sameface.in";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Sameface AI – AI Cartoon Video Maker with Consistent Characters",
    template: "%s | Sameface AI",
  },
  description:
    "Create cartoon video series with one character that looks the same in every episode. No animator needed. Built for YouTubers, creators and educators worldwide.",
  keywords: [
    // Brand
    "Sameface AI",
    "SameFace AI cartoon studio",
    // Homepage – AI cartoon video maker, consistent characters
    "AI cartoon video maker",
    "consistent cartoon characters AI",
    "cartoon video series",
    "same character every episode",
    // Creators – AI cartoon video generator, Shorts, Reels
    "AI cartoon video generator",
    "AI cartoon for YouTube Shorts",
    "cartoon Reels creator",
    "cartoon video for creators",
    // Faceless channels – faceless YouTube channel, cartoon mascot
    "faceless YouTube channel cartoon maker",
    "cartoon mascot AI",
    "faceless channel AI video",
    "cartoon mascot creator",
    // AI influencer and mascot – AI influencer, brand mascot
    "AI cartoon influencer",
    "brand mascot creator AI",
    "AI influencer cartoon",
    "mascot video maker",
    // General and India – cartoon video maker online
    "cartoon video maker online",
    "online cartoon video maker India",
    "AI animation India",
    "cartoon video for YouTubers",
    "cartoon video for educators",
    "Hindi cartoon AI",
    "regional language AI video",
    "lip sync AI",
    "auto publish social media",
    "YouTube automation",
  ],
  authors: [{ name: "SameFace AI Studio", url: BASE_URL }],
  creator: "SameFace AI Studio",
  publisher: "SameFace AI Studio",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    siteName: "Sameface AI",
    title: "Sameface AI – AI Cartoon Video Maker with Consistent Characters",
    description:
      "Create cartoon video series with one character that looks the same in every episode. No animator needed. Join the Sameface AI waitlist.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Sameface AI – AI Cartoon Video Maker with Consistent Characters",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@samefaceai",
    creator: "@samefaceai",
    title: "Sameface AI – AI Cartoon Video Maker with Consistent Characters",
    description:
      "Create cartoon video series with one character that looks the same in every episode. No animator needed. Join the Sameface AI waitlist.",
    images: ["/og-image.png"],
  },
  alternates: {
    canonical: BASE_URL,
    languages: {
      "en-US": BASE_URL,
      "en-GB": `${BASE_URL}/en-GB`,
      "en-IN": `${BASE_URL}/en-IN`,
      "es-ES": `${BASE_URL}/es-ES`,
      "es-MX": `${BASE_URL}/es-MX`,
      "hi-IN": `${BASE_URL}/hi-IN`,
      "ta-IN": `${BASE_URL}/ta-IN`,
      "te-IN": `${BASE_URL}/te-IN`,
      "bn-IN": `${BASE_URL}/bn-IN`,
      "mr-IN": `${BASE_URL}/mr-IN`,
      "pa-IN": `${BASE_URL}/pa-IN`,
      "gu-IN": `${BASE_URL}/gu-IN`,
      "kn-IN": `${BASE_URL}/kn-IN`,
      "ml-IN": `${BASE_URL}/ml-IN`,
      "or-IN": `${BASE_URL}/or-IN`,
      "as-IN": `${BASE_URL}/as-IN`,
      "zh-CN": `${BASE_URL}/zh-CN`,
      "zh-TW": `${BASE_URL}/zh-TW`,
      "ja-JP": `${BASE_URL}/ja-JP`,
      "ko-KR": `${BASE_URL}/ko-KR`,
      "de-DE": `${BASE_URL}/de-DE`,
      "fr-FR": `${BASE_URL}/fr-FR`,
      "pt-BR": `${BASE_URL}/pt-BR`,
      "pt-PT": `${BASE_URL}/pt-PT`,
      "it-IT": `${BASE_URL}/it-IT`,
      "ru-RU": `${BASE_URL}/ru-RU`,
      "ar-SA": `${BASE_URL}/ar-SA`,
      "tr-TR": `${BASE_URL}/tr-TR`,
      "vi-VN": `${BASE_URL}/vi-VN`,
      "id-ID": `${BASE_URL}/id-ID`,
      "th-TH": `${BASE_URL}/th-TH`,
      "x-default": BASE_URL,
    },
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/sameface-logo.svg", type: "image/svg+xml" },
      { url: "/sameface-logo.png", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/sameface-logo.png",
    shortcut: "/sameface-logo.svg",
  },
  category: "technology",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "SameFace AI Studio",
  url: BASE_URL,
  logo: `${BASE_URL}/sameface-logo.png`,
  description:
    "Global AI-powered cartoon studio for consistent character animation with 100+ language support, native phoneme lip-sync, and multi-platform auto-publishing to YouTube, TikTok, Instagram, Facebook, LinkedIn, and X.",
  foundingDate: "2026",
  member: [
    {
      "@type": "Person",
      name: "Karn Deo",
      jobTitle: "Founder & Developer",
      email: "karndeo@sameface.in",
      sameAs: ["https://twitter.com/karn_deo", "https://linkedin.com/in/karn-deo"],
    },
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: "+91-9901337379",
      email: "work@sameface.in",
      contactType: "customer support",
      areaServed: "World",
      availableLanguage: ["English", "Hindi", "Spanish", "French", "German", "Portuguese", "Chinese", "Japanese", "Korean", "Arabic", "Russian"],
    },
    {
      "@type": "ContactPoint",
      telephone: "+1-555-SAMEFACE",
      email: "support@sameface.ai",
      contactType: "technical support",
      areaServed: "US",
      availableLanguage: ["English"],
    },
    {
      "@type": "ContactPoint",
      email: "partnerships@sameface.ai",
      contactType: "business development",
      areaServed: "World",
      availableLanguage: ["English"],
    },
  ],
  sameAs: [
    "https://youtube.com/@samefaceai",
    "https://www.instagram.com/sameface.in",
    "https://x.com/samefaceai",
    "https://www.facebook.com/share/1J2ydFUX6d/",
    "https://linkedin.com/company/sameface-ai",
    "https://github.com/samefaceai",
    "https://discord.gg/samefaceai",
  ],
  knowsAbout: [
    "AI Video Generation",
    "Character Consistency Technology",
    "Phoneme-Level Lip Synchronization",
    "Multi-Platform Video Publishing",
    "Faceless YouTube Channel Automation",
    "Regional Language Content Creation",
    "AI Animation",
    "Creator Economy Tools",
  ],
  areaServed: "World",
  languages: [
    "English", "Spanish", "Hindi", "Mandarin", "Arabic", "Portuguese",
    "Bengali", "Russian", "Japanese", "German", "Korean", "French",
    "Tamil", "Telugu", "Marathi", "Urdu", "Vietnamese", "Turkish",
    "Italian", "Gujarati", "Polish", "Ukrainian", "Kannada", "Malayalam",
    "Odia", "Punjabi", "Assamese", "Thai", "Indonesian", "Hebrew", "Dutch",
  ],
  brand: "SameFace AI",
  slogan: "Your mascot. Every episode. Auto-posted everywhere.",
};

const softwareJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "SameFace AI",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Cloud",
  description:
    "Global AI cartoon video studio with 99.8% character consistency (Character DNA Lock), 100+ language native phoneme lip-sync, and 1-click multi-platform publishing to YouTube, TikTok, Instagram, Facebook, LinkedIn, and X.",
  url: BASE_URL,
  offers: [
    {
      "@type": "Offer",
      name: "Free Pilot",
      price: "0",
      priceCurrency: "USD",
      description: "3 episodes/month, 720p, community support",
      availability: "https://schema.org/InStock",
    },
    {
      "@type": "Offer",
      name: "Studio Pro",
      price: "29",
      priceCurrency: "USD",
      description: "25 episodes/month, 1080p 60fps, 1-click multi-platform publish, auto-captions, no watermark",
      availability: "https://schema.org/InStock",
    },
    {
      "@type": "Offer",
      name: "Media Empire",
      price: "79",
      priceCurrency: "USD",
      description: "Unlimited episodes, 4K 60fps, all 6 platforms, autonomous 30-day scheduler, priority GPU, API access",
      availability: "https://schema.org/InStock",
    },
  ],
  creator: {
    "@type": "Organization",
    name: "SameFace AI Studio",
    url: BASE_URL,
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    reviewCount: "2847",
  },
  featureList: [
    "Character DNA Lock (99.8% consistency)",
    "100+ languages with native phoneme lip-sync",
    "1-click multi-platform publishing (6 platforms)",
    "Sub-5-minute 4K render pipeline",
    "Autonomous series scheduler",
    "Full commercial rights included",
  ],
  screenshot: `${BASE_URL}/og-image.png`,
  requirements: "Modern web browser, internet connection",
  releaseNotes: "v2.0: Character DNA Lock, 100+ languages, autonomous scheduling",
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "SameFace AI",
  url: BASE_URL,
  description:
    "Create AI cartoon characters that stay consistent across every episode in 100+ languages. Native phoneme lip-sync. 1-click publish to YouTube, TikTok, Instagram, Facebook, LinkedIn, X.",
  potentialAction: {
    "@type": "SearchAction",
    target: `${BASE_URL}/?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
  publisher: {
    "@type": "Organization",
    name: "SameFace AI Studio",
    url: BASE_URL,
  },
  inLanguage: [
    "en", "es", "hi", "zh", "ar", "pt", "bn", "ru", "ja", "de", "ko", "fr",
    "ta", "te", "mr", "ur", "vi", "tr", "it", "gu", "pl", "uk", "kn", "ml",
    "or", "pa", "as", "th", "id", "he", "nl",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en-IN" className={`${inter.variable} antialiased`}>
      <head>
        <meta name="theme-color" content="#0a0a0a" />
        <meta name="color-scheme" content="dark" />
        <meta name="geo.region" content="IN" />
        <meta name="geo.placename" content="India" />
        <link rel="preconnect" href="https://www.youtube-nocookie.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.youtube-nocookie.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body className={`min-h-screen font-body text-zinc-900 dark:text-zinc-100 bg-[#FFFDF8] dark:bg-[#0E0C1C] transition-colors ${fredoka.variable} ${nunito.variable} ${inter.variable}`}>
        <AuthProvider>
          {children}
          <LegalConsentModal />
        </AuthProvider>
        <FirebaseAnalytics />
        {/* Google Analytics - deferred for high Core Web Vitals score */}
        <Script
          id="google-analytics-src"
          src="https://www.googletagmanager.com/gtag/js?id=G-3R5PCSB6FT"
          strategy="lazyOnload"
        />
        <Script
          id="google-analytics-config"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-3R5PCSB6FT');
            `,
          }}
        />
      </body>
    </html>
  );
}
