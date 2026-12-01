// ─────────────────────────────────────────────────────────────
// src/config/sameface.ts
// SINGLE SOURCE OF TRUTH for:
// - Brand identity (name, domain, tagline, logo)
// - Colors (violet #6C4DFF, yellow #FFC83D, cream #FFF4D6, navy #1F1B3A, pink #FF5C93)
// - Fonts (Fredoka, Nunito)
// - Launch Mode Flag (NEXT_PUBLIC_LAUNCH_MODE: "waitlist" | "live")
// - Plan names, monthly/yearly USD prices, credit limits
// - Credit costs (what 1 credit buys)
// - Cartoon styles & aspects
// ─────────────────────────────────────────────────────────────

export type LaunchMode = "waitlist" | "live";

export const LAUNCH_MODE: LaunchMode =
  (process.env.NEXT_PUBLIC_LAUNCH_MODE as LaunchMode) || "waitlist";

export const IS_WAITLIST_MODE = LAUNCH_MODE === "waitlist";

export const SAMEFACE_BRAND = {
  name: "Sameface",
  legalName: "Sameface AI Studio Inc.",
  domain: "sameface.in",
  url: "https://sameface.in",
  tagline: "Make a cartoon series. Keep the same face every episode.",
  subline:
    "Design your cartoon character once. Our AI locks their facial geometry, clothing and style across every scene, episode and series — without hiring an animator.",
  contactEmail: "work@sameface.in",
  supportEmail: "work@sameface.in",

  // Assets
  logo: "/sameface-logo.svg",
  icon: "/sameface-icon.svg",
  favicon: "/favicon.ico",

  // Brand Palette
  colors: {
    violet: "#6C4DFF", // Primary brand color
    yellow: "#FFC83D", // Highlight / energy
    cream: "#FFF4D6", // Light background / sticker accent
    navy: "#1F1B3A", // Deep text / dark mode canvas
    pink: "#FF5C93", // Accent / pop
    white: "#FFFFFF",
    grayBorder: "#E2E0EE",
    grayDarkBorder: "#2E2A52",
  },

  // Fonts
  fonts: {
    heading: "Fredoka, system-ui, sans-serif",
    body: "Nunito, system-ui, sans-serif",
  },

  socials: {
    twitter: "https://twitter.com/samefaceai",
    youtube: "https://youtube.com/@samefaceai",
    discord: "https://discord.gg/sameface",
    github: "https://github.com/sameface920/sameface",
  },
};

// ─────────────────────────────────────────────────────────────
// What does a credit buy? (Transparent explainer)
// ─────────────────────────────────────────────────────────────
export const CREDIT_ECONOMY = {
  explainerNote: "Credits are deducted per action. Failed jobs are auto-refunded.",
  costs: [
    { action: "1 Character look generation (4 candidates)", credits: 4, unit: "per generation" },
    { action: "1 Storyboard scene image (HD)", credits: 2, unit: "per image" },
    { action: "1 Voice generation minute (AI lip-sync)", credits: 5, unit: "per minute" },
    { action: "1 Rendered episode minute (1080p)", credits: 15, unit: "per minute" },
    { action: "4K Render upgrade", credits: 10, unit: "per episode" },
  ],
};

// ─────────────────────────────────────────────────────────────
// Plans & Pricing (in USD)
// ─────────────────────────────────────────────────────────────
export interface PricingPlan {
  id: "free" | "creator" | "pro" | "studio";
  name: string;
  badge?: string;
  monthlyPriceUsd: number;
  yearlyPriceUsdPerMonth: number;
  monthlyCredits: number;
  creditsLabel: string;
  description: string;
  popular?: boolean;
  features: string[];
  watermark: boolean;
  ctaTextWaitlist: string;
  ctaTextLive: string;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free Trial",
    badge: "Get started",
    monthlyPriceUsd: 0,
    yearlyPriceUsdPerMonth: 0,
    monthlyCredits: 50,
    creditsLabel: "50 trial credits (one-time)",
    description: "Try Character Lock and render your first short preview scene.",
    watermark: true,
    features: [
      "50 one-time trial credits",
      "1 Character Lock slot",
      "Shorts (9:16) & Landscape (16:9)",
      "Standard voice library",
      "Small Sameface watermark on renders",
      "Community support",
    ],
    ctaTextWaitlist: "Join waitlist for free trial",
    ctaTextLive: "Start for free",
  },
  {
    id: "creator",
    name: "Creator",
    badge: "Solo Creators",
    monthlyPriceUsd: 19,
    yearlyPriceUsdPerMonth: 15,
    monthlyCredits: 500,
    creditsLabel: "500 credits / month",
    description: "Ideal for YouTubers, TikTokers and animators publishing weekly series.",
    watermark: false,
    features: [
      "500 monthly credits (resets monthly)",
      "5 Character Lock slots",
      "No watermarks",
      "1080p Full HD renders",
      "All 6 cartoon styles",
      "Script-to-storyboard generator",
      "Standard render queue",
    ],
    ctaTextWaitlist: "Join Creator waitlist",
    ctaTextLive: "Get Creator plan",
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Most popular",
    popular: true,
    monthlyPriceUsd: 49,
    yearlyPriceUsdPerMonth: 39,
    monthlyCredits: 2000,
    creditsLabel: "2,000 credits / month",
    description: "For professional creators, studios and channels publishing multiple episodes weekly.",
    watermark: false,
    features: [
      "2,000 monthly credits (resets monthly)",
      "Unlimited Character Lock slots",
      "No watermarks",
      "4K Cinema render export",
      "Priority render queue",
      "Full voice cloning & custom accents",
      "Multi-scene series editor",
      "Priority email support",
    ],
    ctaTextWaitlist: "Join Pro waitlist",
    ctaTextLive: "Get Pro plan",
  },
  {
    id: "studio",
    name: "Studio",
    badge: "Teams & Agencies",
    monthlyPriceUsd: 149,
    yearlyPriceUsdPerMonth: 119,
    monthlyCredits: 7500,
    creditsLabel: "7,500 credits / month",
    description: "High-volume animation pipelines, digital agencies and commercial media networks.",
    watermark: false,
    features: [
      "7,500 monthly credits (resets monthly)",
      "Unlimited Character Lock slots",
      "Dedicated GPU cluster slot",
      "Ultra-fast sub-minute rendering",
      "3 Team member seats included",
      "Commercial licensing & IP transfer",
      "REST & Webhook API access",
      "Dedicated account manager",
    ],
    ctaTextWaitlist: "Join Studio waitlist",
    ctaTextLive: "Get Studio plan",
  },
];

// Top-up credit packs
export const CREDIT_PACKS = [
  { id: "pack-small", credits: 250, priceUsd: 10, label: "Starter Pack" },
  { id: "pack-medium", credits: 1000, priceUsd: 30, popular: true, label: "Creator Pack" },
  { id: "pack-large", credits: 2500, priceUsd: 65, label: "Studio Pack" },
];

// ─────────────────────────────────────────────────────────────
// 6 Signature Cartoon Styles
// ─────────────────────────────────────────────────────────────
export const CARTOON_STYLES = [
  {
    id: "pixar-3d",
    name: "Pixar 3D",
    tagline: "Volumetric, expressive & warm",
    description: "Soft subsurface skin, detailed textures, cinematic rim lighting and big expressive eyes.",
    accent: "#6C4DFF",
  },
  {
    id: "modern-2d",
    name: "Modern 2D Vector",
    tagline: "Clean, punchy & flat",
    description: "Bold clean contour lines, geometric character silhouettes and saturated pop-culture palettes.",
    accent: "#FF5C93",
  },
  {
    id: "anime",
    name: "Japanese Anime",
    tagline: "Dynamic, cel-shaded & kinetic",
    description: "Sakuga animation lines, sharp stylized hair, emotional gradient eyes and action camera frames.",
    accent: "#FFC83D",
  },
  {
    id: "rubberhose",
    name: "1930s Rubberhose",
    tagline: "Vintage, bouncy & nostalgic",
    description: "Pie eyes, spaghetti limbs, grainy film vignettes, and classic early-animation cheerfulness.",
    accent: "#1F1B3A",
  },
  {
    id: "comic",
    name: "Comic Book",
    tagline: "Halftone, ink-heavy & graphic",
    description: "Screen-tone halftone textures, bold black drop-shadows and expressive comic dialogue balloons.",
    accent: "#6C4DFF",
  },
  {
    id: "claymation",
    name: "Claymation",
    tagline: "Tactile, quirky & stop-motion",
    description: "Plasticine finger-marks, 12fps stop-motion rhythm and physical clay depth.",
    accent: "#FF5C93",
  },
];

// ─────────────────────────────────────────────────────────────
// Real Neutral Trust Chips (No fake logos or fake claims)
// ─────────────────────────────────────────────────────────────
export const TRUST_CHIPS = [
  { icon: "🎭", text: "Same character every episode" },
  { icon: "📱", text: "Shorts, Reels & YouTube" },
  { icon: "✍️", text: "Script to complete video" },
  { icon: "🔒", text: "You own 100% of your character IP" },
];

// ─────────────────────────────────────────────────────────────
// 4 Steps: From idea to episode
// ─────────────────────────────────────────────────────────────
export const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Design & Lock Your Character",
    desc: "Describe your character or upload a single drawing. Pick your favorite look and click Lock. The face, clothes and proportions are permanently bound.",
    tag: "Character DNA",
  },
  {
    step: "02",
    title: "Write or Paste Your Script",
    desc: "Type a short story, dialogue or joke. Sameface automatically breaks your script into structured storyboard scenes with camera directions.",
    tag: "Storyboard Engine",
  },
  {
    step: "03",
    title: "Pick Voices & Languages",
    desc: "Assign distinct cartoon voices for your characters. Micro-phoneme lip-sync automatically synchronizes mouth shapes to every spoken word.",
    tag: "AI Lip-Sync",
  },
  {
    step: "04",
    title: "Render & Publish Everywhere",
    desc: "Export in vertical 9:16 for Shorts/TikTok or widescreen 16:9 for YouTube. Download the full video or duplicate for the next episode in your series.",
    tag: "Export Ready",
  },
];

// ─────────────────────────────────────────────────────────────
// Use Cases
// ─────────────────────────────────────────────────────────────
export const USE_CASES = [
  {
    icon: "📱",
    title: "YouTube Shorts & TikTok",
    desc: "Publish daily comedy sketches or serialized stories where viewers instantly recognize your mascot.",
  },
  {
    icon: "🎭",
    title: "Faceless YouTube Channels",
    desc: "Build a profitable YouTube brand without ever putting your own face on camera. Let your character host.",
  },
  {
    icon: "📖",
    title: "Kids Stories & Bedtime Tales",
    desc: "Bring storybooks to life. Keep the animal hero identical from page 1 to the series finale.",
  },
  {
    icon: "🎓",
    title: "Education & Explainers",
    desc: "Explain complex science, history or finance topics using an engaging animated cartoon professor.",
  },
  {
    icon: "🧸",
    title: "Brand Mascots & Startups",
    desc: "Turn your company mascot into an active content creator for product updates, ads, and socials.",
  },
  {
    icon: "🎙️",
    title: "Podcast & Audio Clips",
    desc: "Transform your audio podcast highlights into viral cartoon clips that draw thousands of new listeners.",
  },
];

// ─────────────────────────────────────────────────────────────
// Factual Comparison Table (No competitor disparagement)
// ─────────────────────────────────────────────────────────────
export const COMPARISON_TABLE = [
  {
    feature: "Character identity across scenes",
    sameface: "Locked & identical every time",
    genericAi: "Random face changes every scene",
    traditional: "Requires manual animator team",
  },
  {
    feature: "Series & episodic continuity",
    sameface: "Built-in project & series folders",
    genericAi: "Single prompt generation only",
    traditional: "Manual asset libraries",
  },
  {
    feature: "Designed specifically for cartoons",
    sameface: "6 Tuned cartoon shaders & styles",
    genericAi: "General photoreal bias with artifacts",
    traditional: "Full animation software suite",
  },
  {
    feature: "Predictable credit pricing",
    sameface: "Transparent credits + failed auto-refund",
    genericAi: "Opaque token burns on bad outputs",
    traditional: "$3,000 - $8,000 per episode",
  },
  {
    feature: "Turnaround time per 60s episode",
    sameface: "Under 3 minutes",
    genericAi: "Hours of manual stitching",
    traditional: "2 to 4 weeks",
  },
  {
    feature: "Commercial IP ownership",
    sameface: "100% Client-owned, royalty free",
    genericAi: "Terms vary by tier and provider",
    traditional: "Work-for-hire contract dependent",
  },
];

// ─────────────────────────────────────────────────────────────
// FAQ Items
// ─────────────────────────────────────────────────────────────
export const FAQ_ITEMS = [
  {
    q: "How does Character Lock keep my character the same?",
    a: "When you lock a character, Sameface binds their facial geometry, proportions, hair and outfit into a persistent identity seed. In every subsequent scene or episode, the generator references this exact seed so your character never morphs or drifts into someone else.",
  },
  {
    q: "What does a credit buy, and do unused credits rollover?",
    a: "Monthly plan credits reset each billing cycle and do not roll over, ensuring server resources are predictable. Top-up credit packs you purchase never expire. A typical 60-second animated short with 4 scenes, dialogue voiceover and 1080p rendering costs approximately 30-45 credits in total.",
  },
  {
    q: "Can I use Sameface videos commercially on YouTube, TikTok and Instagram?",
    a: "Yes. All paid tiers (Creator, Pro, Studio) grant you 100% exclusive commercial rights to monetize, license, and distribute your generated videos on YouTube, TikTok, Instagram, television, and client projects.",
  },
  {
    q: "What languages and voices are supported?",
    a: "Sameface supports natural voice generation and phoneme-level lip-sync in English (multiple global accents), Spanish, Japanese, French, German, Portuguese, Hindi, and more. Our lip-sync engine matches the character's mouth shapes to spoken phonemes automatically.",
  },
  {
    q: "What happens if a scene generation fails or is interrupted?",
    a: "If a generation fails due to a network glitch or server error, all credits spent on that failed job are automatically refunded back to your account balance instantly.",
  },
  {
    q: "How does the Launch Mode / Waitlist work?",
    a: "During our early access phase, new accounts enter through the waitlist to ensure our rendering infrastructure maintains fast speeds. You will receive an invitation email with bonus credits as soon as your spot opens up.",
  },
];
