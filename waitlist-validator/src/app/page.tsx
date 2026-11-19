import type { Metadata } from "next";
import { SITE } from "@/config/site";
import MascotClient from "@/app/mascot/MascotClient";

const c = SITE.mascot;
const BASE_URL = "https://sameface.in";

export const metadata: Metadata = {
  title: "Sameface AI – AI Cartoon Video Maker with Consistent Characters",
  description:
    "Create cartoon video series with one character that looks the same in every episode. No animator needed. Join the Sameface AI waitlist.",
  keywords: [
    "AI cartoon video maker",
    "consistent cartoon characters AI",
    "cartoon video series",
    "Sameface AI",
    "AI cartoon video generator",
    "AI cartoon for YouTube Shorts",
    "cartoon Reels creator",
    "cartoon video for creators",
    "faceless YouTube channel cartoon maker",
    "cartoon mascot AI",
    "faceless channel AI video",
    "cartoon mascot creator",
    "AI cartoon influencer",
    "brand mascot creator AI",
    "AI influencer cartoon",
    "mascot video maker",
    "cartoon video maker online",
    "online cartoon video maker India",
    "AI animation India",
    "cartoon video for YouTubers",
    "cartoon video for educators",
  ],
  alternates: { canonical: BASE_URL },
  openGraph: {
    title: "Sameface AI – AI Cartoon Video Maker with Consistent Characters",
    description:
      "Create cartoon video series with one character that looks the same in every episode. No animator needed. Join the Sameface AI waitlist.",
    type: "website",
    url: BASE_URL,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Sameface AI – AI Cartoon Video Maker" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sameface AI – AI Cartoon Video Maker with Consistent Characters",
    description:
      "Create cartoon video series with one character that looks the same in every episode. No animator needed. Join the Sameface AI waitlist.",
    images: ["/og-image.png"],
  },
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
        text: "SameFace AI is an AI cartoon video studio that keeps your character's face 100% consistent across every episode. It supports 14+ Indian regional languages with native lip-sync and auto-publishes to YouTube, Instagram, TikTok, and Facebook in one click.",
      },
    },
    {
      "@type": "Question",
      name: "Does SameFace AI support Hindi and other Indian languages?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace AI supports 14+ Indian regional languages including Hindi, Tamil, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, and more — each with authentic dialect voices and sub-frame phoneme lip-sync.",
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
      name: "Can I auto-publish to YouTube and Instagram with SameFace AI?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. SameFace AI has a 1-click multi-channel auto-publisher that posts directly to YouTube (main videos + Shorts), Instagram Reels, TikTok, and Facebook simultaneously. It also auto-generates SEO titles, descriptions, hashtags, and thumbnails for each platform.",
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
        text: "SameFace AI is built for Indian YouTubers, faceless channel creators, regional language content creators, media agencies, and anyone who wants to build a consistent cartoon series without hiring animators.",
      },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <MascotClient />
    </>
  );
}
