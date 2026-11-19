import type { Metadata } from "next";
import { SITE } from "@/config/site";
import MascotClient from "@/app/mascot/MascotClient";

const BASE_URL = "https://sameface.in";

export const metadata: Metadata = {
  title: "Join Waitlist – Sameface AI Cartoon Video Maker",
  description:
    "Join the Sameface AI waitlist for early access. Create consistent cartoon characters with 99.8% DNA Lock, 100+ languages, native lip-sync, 1-click multi-platform publishing. Founder Pass: 50% off lifetime.",
  keywords: [
    // Waitlist & early access
    "AI cartoon waitlist",
    "Sameface AI waitlist",
    "early access AI video generator",
    "founder pass AI cartoon",
    // Homepage (AI cartoon video maker, consistent characters)
    "AI cartoon video maker",
    "consistent cartoon characters AI",
    "cartoon video series",
    "Sameface AI",
    // Creators (AI cartoon video generator, Shorts, Reels)
    "AI cartoon video generator",
    "AI cartoon for YouTube Shorts",
    "cartoon Reels creator",
    "cartoon video for creators",
    // Faceless channels (faceless YouTube channel, cartoon mascot)
    "faceless YouTube channel cartoon maker",
    "cartoon mascot AI",
    "faceless channel AI video",
    "cartoon mascot creator",
    // AI influencer and mascot (AI influencer, brand mascot)
    "AI cartoon influencer",
    "brand mascot creator AI",
    "AI influencer cartoon",
    "mascot video maker",
    // Global + India
    "cartoon video maker online",
    "online cartoon video maker",
    "AI animation",
    "cartoon video for YouTubers",
    "cartoon video for educators",
  ],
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
  openGraph: {
    title: "Join Waitlist – Sameface AI Cartoon Video Maker",
    description:
      "Join the Sameface AI waitlist for early access. Consistent characters, 100+ languages, native lip-sync, 1-click publish. Founder Pass: 50% off lifetime.",
    type: "website",
    url: BASE_URL,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Sameface AI – Join Waitlist for AI Cartoon Video Maker" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@samefaceai",
    creator: "@samefaceai",
    title: "Join Waitlist – Sameface AI Cartoon Video Maker",
    description:
      "Join the Sameface AI waitlist for early access. Consistent characters, 100+ languages, native lip-sync, 1-click publish. Founder Pass: 50% off lifetime.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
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
      name: "Founder Pass Waitlist",
      price: "0",
      priceCurrency: "USD",
      description: "Join waitlist for 50% lifetime discount + 1,000 free 4K credits. Invite-only early access.",
      availability: "https://schema.org/PreOrder",
    },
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

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is SameFace AI?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI is a global AI cartoon video studio that keeps your character's face 100% consistent across every episode. It supports 100+ languages worldwide with native phoneme lip-sync and auto-publishes to YouTube, Instagram, TikTok, Facebook, LinkedIn, and X in one click.",
      },
    },
    {
      "@type": "Question",
      name: "Does SameFace AI support multiple languages?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace AI supports 100+ languages worldwide including English, Spanish, Hindi, Mandarin, Arabic, Portuguese, French, German, Japanese, Korean, and 90+ more — each with authentic native phoneme lip-sync and dialect-accurate voices.",
      },
    },
    {
      "@type": "Question",
      name: "How does SameFace AI keep my cartoon character consistent across episodes?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI uses a proprietary Character DNA Lock system that permanently stores your mascot's facial geometry, clothing style, color palette, and proportions. This DNA is applied to every new episode, guaranteeing 99.8–100% visual consistency regardless of scene, action, or angle.",
      },
    },
    {
      "@type": "Question",
      name: "Can I auto-publish to YouTube, Instagram, TikTok, and more with SameFace AI?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace AI has a 1-click multi-platform auto-publisher that posts directly to YouTube (main videos + Shorts), Instagram Reels, TikTok, Facebook, LinkedIn, and X simultaneously. It auto-generates SEO titles, descriptions, hashtags, and thumbnails optimized for each platform.",
      },
    },
    {
      "@type": "Question",
      name: "Is SameFace AI free to use?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI is currently in invite-only early access. You can join the waitlist for free and secure a Founder Pass with a 50% lifetime discount before the public launch.",
      },
    },
    {
      "@type": "Question",
      name: "Who is SameFace AI designed for?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "SameFace AI is built for YouTubers, faceless channel creators, global content creators, media agencies, educators, brands, and anyone who wants to build a consistent cartoon series without hiring animators — worldwide.",
      },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <MascotClient />
    </>
  );
}

