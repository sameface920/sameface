/**
 * Marketing Routes Configuration
 *
 * Single source of truth for all marketing route paths.
 * The base path is currently '/newhomepage' for the new marketing site.
 * When cutting over to production at '/', only change BASE_PATH.
 */

export const MARKETING_BASE_PATH = '/newhomepage' as const;

/**
 * Generates a full marketing route with the base path prefix.
 */
export function marketingRoute(path: string): string {
  if (!path.startsWith('/')) path = `/${path}`;
  return `${MARKETING_BASE_PATH}${path}`;
}

// ---------------------------------------------------------------------------
// Route Definitions
// ---------------------------------------------------------------------------

export const MARKETING_ROUTES = {
  /** Home page */
  home: marketingRoute(''),

  /** How it works page */
  howItWorks: marketingRoute('how-it-works'),

  /** Examples/Showcase page */
  examples: marketingRoute('examples'),

  /** Pricing page */
  pricing: marketingRoute('pricing'),

  /** FAQ page */
  faq: marketingRoute('faq'),

  /** Contact page */
  contact: marketingRoute('contact'),

  // Legal pages
  terms: marketingRoute('terms'),
  privacy: marketingRoute('privacy'),
  acceptableUse: marketingRoute('acceptable-use'),
  refundPolicy: marketingRoute('refund-policy'),
  cookies: marketingRoute('cookies'),

  // Auth routes (handled by main app)
  login: '/login',
  signup: '/signup',
  waitlist: '/waitlist', // The existing live waitlist page

  // App routes (live mode only)
  app: '/app',
  dashboard: '/dashboard',
} as const;

// ---------------------------------------------------------------------------
// Anchor IDs for in-page navigation
// ---------------------------------------------------------------------------

export const ANCHOR_IDS = {
  hero: 'hero',
  features: 'features',
  howItWorks: 'how-it-works',
  examples: 'examples',
  pricing: 'pricing',
  faq: 'faq',
  testimonials: 'testimonials',
  cta: 'cta',
  footer: 'footer',
} as const;

// ---------------------------------------------------------------------------
// Navigation Item Definitions
// ---------------------------------------------------------------------------

export interface NavItem {
  labelKey: string;
  href: string;
  hiddenInWaitlist?: boolean;
  external?: boolean;
}

export function getMarketingNavItems(waitlistMode: boolean): Array<{
  labelKey: string;
  href: string;
  hiddenInWaitlist?: boolean;
}> {
  return [
    { labelKey: 'nav.howItWorks', href: MARKETING_ROUTES.howItWorks },
    { labelKey: 'nav.examples', href: MARKETING_ROUTES.examples, hiddenInWaitlist: true },
    { labelKey: 'nav.pricing', href: MARKETING_ROUTES.pricing, hiddenInWaitlist: true },
    { labelKey: 'nav.faq', href: MARKETING_ROUTES.faq, hiddenInWaitlist: true },
    { labelKey: 'nav.contact', href: MARKETING_ROUTES.contact, hiddenInWaitlist: true },
  ].filter((item) => !item.hiddenInWaitlist || !waitlistMode);
}

export function getFooterNavItems(): Array<{
  section: string;
  items: Array<{ labelKey: string; href: string; external?: boolean; hiddenInWaitlist?: boolean }>;
}> {
  return [
    {
      section: 'footer.product',
      items: [
        { labelKey: 'footer.howItWorks', href: MARKETING_ROUTES.howItWorks },
        { labelKey: 'footer.examples', href: MARKETING_ROUTES.examples },
        { labelKey: 'footer.pricing', href: MARKETING_ROUTES.pricing },
        { labelKey: 'footer.faq', href: MARKETING_ROUTES.faq },
      ],
    },
    {
      section: 'footer.company',
      items: [
        { labelKey: 'footer.contact', href: MARKETING_ROUTES.contact },
        { labelKey: 'footer.about', href: '/about', hiddenInWaitlist: true },
        { labelKey: 'footer.careers', href: '/careers', hiddenInWaitlist: true },
        { labelKey: 'footer.blog', href: '/blog', hiddenInWaitlist: true },
      ],
    },
    {
      section: 'footer.legal',
      items: [
        { labelKey: 'footer.terms', href: MARKETING_ROUTES.terms },
        { labelKey: 'footer.privacy', href: MARKETING_ROUTES.privacy },
        { labelKey: 'footer.acceptableUse', href: MARKETING_ROUTES.acceptableUse },
        { labelKey: 'footer.refundPolicy', href: MARKETING_ROUTES.refundPolicy },
        { labelKey: 'footer.cookies', href: MARKETING_ROUTES.cookies },
      ],
    },
  ];
}

// ---------------------------------------------------------------------------
// CTA Definitions (used by layout components)
// ---------------------------------------------------------------------------

export interface CtaConfig {
  labelKey: string;
  href: string;
  variant: 'primary' | 'secondary' | 'outline';
}

export interface CtaConfigMap {
  header: CtaConfig;
  footer: CtaConfig;
  hero: CtaConfig;
  inline: CtaConfig;
}

export function getCtaConfig(waitlistMode: boolean): CtaConfigMap {
  const mode = waitlistMode ? 'waitlist' : 'live';
  const all = {
    header: {
      waitlist: { labelKey: 'Join Waitlist', href: process.env.NEXT_PUBLIC_WAITLIST_URL || '/waitlist', variant: 'primary' as const },
      live: { labelKey: 'Get Started', href: process.env.NEXT_PUBLIC_SIGNUP_URL || '/signup', variant: 'primary' as const },
    },
    footer: {
      waitlist: { labelKey: 'Join Waitlist', href: process.env.NEXT_PUBLIC_WAITLIST_URL || '/waitlist', variant: 'secondary' as const },
      live: { labelKey: 'Get Started', href: process.env.NEXT_PUBLIC_SIGNUP_URL || '/signup', variant: 'primary' as const },
    },
    hero: {
      waitlist: { labelKey: 'Join Waitlist', href: process.env.NEXT_PUBLIC_WAITLIST_URL || '/waitlist', variant: 'primary' as const },
      live: { labelKey: 'Get Started', href: process.env.NEXT_PUBLIC_SIGNUP_URL || '/signup', variant: 'primary' as const },
    },
    inline: {
      waitlist: { labelKey: 'Join Waitlist', href: process.env.NEXT_PUBLIC_WAITLIST_URL || '/waitlist', variant: 'outline' as const },
      live: { labelKey: 'Get Started', href: process.env.NEXT_PUBLIC_SIGNUP_URL || '/signup', variant: 'primary' as const },
    },
  };
  return {
    header: all.header[mode],
    footer: all.footer[mode],
    hero: all.hero[mode],
    inline: all.inline[mode],
  };
}

// ---------------------------------------------------------------------------
// Helper: Generate full URL with base path
// ---------------------------------------------------------------------------

export function route(path: string): string {
  if (!path.startsWith('/')) path = `/${path}`;
  if (path.startsWith(MARKETING_BASE_PATH)) return path;
  if (path === '/') return MARKETING_BASE_PATH;
  return `${MARKETING_BASE_PATH}${path}`;
}

// ---------------------------------------------------------------------------
// Sitemap Generation
// ---------------------------------------------------------------------------

export function generateSitemapEntries(baseUrl: string): Array<{ url: string; changefreq: string; priority: number }> {
  const now = new Date().toISOString().split('T')[0];

  return [
    { url: `${baseUrl}${MARKETING_BASE_PATH}`, changefreq: 'daily', priority: 1.0 },
    { url: `${baseUrl}${MARKETING_ROUTES.howItWorks}`, changefreq: 'weekly', priority: 0.8 },
    { url: `${baseUrl}${MARKETING_ROUTES.examples}`, changefreq: 'weekly', priority: 0.7 },
    { url: `${baseUrl}${MARKETING_ROUTES.pricing}`, changefreq: 'weekly', priority: 0.8 },
    { url: `${baseUrl}${MARKETING_ROUTES.faq}`, changefreq: 'monthly', priority: 0.6 },
    { url: `${baseUrl}${MARKETING_ROUTES.contact}`, changefreq: 'monthly', priority: 0.5 },
    { url: `${baseUrl}${MARKETING_ROUTES.terms}`, changefreq: 'yearly', priority: 0.3 },
    { url: `${baseUrl}${MARKETING_ROUTES.privacy}`, changefreq: 'yearly', priority: 0.3 },
    { url: `${baseUrl}${MARKETING_ROUTES.acceptableUse}`, changefreq: 'yearly', priority: 0.3 },
    { url: `${baseUrl}${MARKETING_ROUTES.refundPolicy}`, changefreq: 'yearly', priority: 0.3 },
    { url: `${baseUrl}${MARKETING_ROUTES.cookies}`, changefreq: 'yearly', priority: 0.3 },
  ].map((entry) => ({ ...entry, lastmod: now }));
}

// ---------------------------------------------------------------------------
// Type Exports
// ---------------------------------------------------------------------------

export type MarketingRouteKey = keyof typeof MARKETING_ROUTES;
export type MarketingRoute = typeof MARKETING_ROUTES[MarketingRouteKey];