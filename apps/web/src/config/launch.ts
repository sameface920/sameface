/**
 * Launch Mode Configuration
 *
 * Single source of truth for the launch state (waitlist vs live).
 * Reads only from environment variables - never mutates.
 * All values have safe defaults and validation with zod.
 */

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Environment Schema
// ---------------------------------------------------------------------------

const LaunchEnvSchema = z.object({
  // Public (inlined at build time via NEXT_PUBLIC_)
  NEXT_PUBLIC_LAUNCH_MODE: z
    .enum(['waitlist', 'live'])
    .optional()
    .default('waitlist')
    .describe('Launch mode: "waitlist" (default) or "live".'),
  NEXT_PUBLIC_WAITLIST_URL: z
    .string()
    .url()
    .optional()
    .default('https://sameface.in/waitlist')
    .describe('URL of the waitlist page (used in waitlist mode).'),
  NEXT_PUBLIC_ANNOUNCEMENT_ENABLED: z
    .string()
    .optional()
    .transform((v) => v === 'true')
    .default(false)
    .describe('Whether to show the announcement bar.'),
  NEXT_PUBLIC_SHOW_INCEPTION_BADGE: z
    .string()
    .optional()
    .transform((v) => v === 'true')
    .default(false)
    .describe('Whether to show the NVIDIA Inception badge.'),

  // Server-only (never exposed to client bundle)
  EARLY_ACCESS_ALLOWLIST: z
    .string()
    .optional()
    .transform((v) => (v ? v.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean) : []))
    .default('')
    .describe('Comma-separated email allowlist for early access (server-only).'),
} as const);

// ---------------------------------------------------------------------------
// Launch Config Types
// ---------------------------------------------------------------------------

export type LaunchMode = 'waitlist' | 'live';

export interface LaunchConfig {
  /** Current launch mode */
  mode: LaunchMode;
  /** URL of the waitlist page (used in waitlist mode CTAs) */
  waitlistUrl: string;
  /** Main application URL (used in live mode CTAs) */
  appUrl: string;
  /** Signup page URL (used in live mode CTAs) */
  signupUrl: string;
  /** Login page URL */
  loginUrl: string;
  /** Early access allowlist (server-only, never exposed to client) */
  earlyAccessAllowlistEnabled: boolean;
  earlyAccessAllowlist: ReadonlySet<string>;
  /** Announcement bar configuration */
  announcement: {
    enabled: boolean;
    messageKey: string;
    href?: string;
  };
  /** Feature flags */
  flags: {
    showInceptionBadge: boolean;
    showLanguageSelector: boolean;
    showThemeToggle: boolean;
  };
  /** Internal flag for server-only overrides */
  isServerOverride: boolean;
}

// ---------------------------------------------------------------------------
// Internal Parsing
// ---------------------------------------------------------------------------

function parseEnv(): z.infer<typeof LaunchEnvSchema> {
  const result = LaunchEnvSchema.safeParse(process.env);
  if (!result.success) {
    // In development, warn but don't crash; use defaults
    console.warn('[launch-config] Invalid env, using defaults:', result.error.flatten().fieldErrors);
    return {
      NEXT_PUBLIC_LAUNCH_MODE: 'waitlist',
      NEXT_PUBLIC_WAITLIST_URL: 'https://sameface.in/waitlist',
      NEXT_PUBLIC_ANNOUNCEMENT_ENABLED: false,
      NEXT_PUBLIC_SHOW_INCEPTION_BADGE: false,
      EARLY_ACCESS_ALLOWLIST: [],
    };
  }
  return result.data;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

let cachedConfig: LaunchConfig | null = null;
let serverOverride: 'waitlist' | 'live' | null = null;

/**
 * Sets a server-only runtime override for the launch mode.
 * This is read per-request in server code ONLY (never for static page content).
 * Use with caution - only for gating access in server code.
 * @param mode - 'waitlist' | 'live' | null (to clear)
 */
export function setLaunchModeOverride(mode: 'waitlist' | 'live' | null): void {
  if (mode && !['waitlist', 'live'].includes(mode)) {
    throw new Error('Invalid launch mode override');
  }
  serverOverride = mode;
}

/**
 * Gets the effective launch mode, respecting server override.
 * Server code should use this; client code uses the inlined NEXT_PUBLIC_LAUNCH_MODE.
 */
function getEffectiveMode(envMode: LaunchMode): LaunchMode {
  if (serverOverride) return serverOverride;
  return envMode;
}

/**
 * Builds the complete launch config from environment.
 * Pure function - no side effects, safe for both server and client (client gets inlined values).
 */
export function getLaunchConfig(): LaunchConfig {
  const env = parseEnv();
  const mode = getEffectiveMode(env.NEXT_PUBLIC_LAUNCH_MODE);

  const isLive = mode === 'live';
  const isWaitlist = mode === 'waitlist';

  // Build allowlist set (server-only, never exposed to client)
  const allowlist = new Set(env.EARLY_ACCESS_ALLOWLIST);

  return {
    mode: getEffectiveMode(env.NEXT_PUBLIC_LAUNCH_MODE),
    waitlistUrl: env.NEXT_PUBLIC_WAITLIST_URL,
    appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://sameface.in/app',
    signupUrl: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup',
    loginUrl: process.env.NEXT_PUBLIC_LOGIN_URL || 'https://sameface.in/login',
    earlyAccessAllowlistEnabled: env.EARLY_ACCESS_ALLOWLIST.length > 0,
    earlyAccessAllowlist: new Set(env.EARLY_ACCESS_ALLOWLIST),
    announcement: {
      enabled: env.NEXT_PUBLIC_ANNOUNCEMENT_ENABLED,
      messageKey: 'announcement.default',
      href: process.env.NEXT_PUBLIC_ANNOUNCEMENT_HREF,
    },
    flags: {
      showInceptionBadge: env.NEXT_PUBLIC_SHOW_INCEPTION_BADGE,
      showLanguageSelector: false, // TODO: enable when i18n is ready
      showThemeToggle: true,
    },
    isServerOverride: !!serverOverride,
  };
}

// ---------------------------------------------------------------------------
// Resolver Functions (used by UI components)
// ---------------------------------------------------------------------------

/**
 * Returns CTA configuration for a given placement.
 * @param placement - Where the CTA appears ('header', 'footer', 'hero', 'inline')
 * @returns { labelKey, href, variant }
 */
export function getCta(placement: 'header' | 'footer' | 'hero' | 'inline' = 'header') {
  const config = getLaunchConfig();
  const isLive = config.mode === 'live';

  const base = {
    header: { waitlist: { labelKey: 'cta.waitlist.join', href: config.waitlistUrl, variant: 'primary' as const },
                  live: { labelKey: 'cta.live.getStarted', href: config.signupUrl, variant: 'primary' as const } },
    footer: { waitlist: { labelKey: 'cta.waitlist.join', href: config.waitlistUrl, variant: 'secondary' as const },
                  live: { labelKey: 'cta.live.getStarted', href: config.signupUrl, variant: 'primary' as const } },
    hero: { waitlist: { labelKey: 'cta.hero.joinWaitlist', href: config.waitlistUrl, variant: 'primary' as const },
            live: { labelKey: 'cta.hero.getStarted', href: config.signupUrl, variant: 'primary' as const } },
    inline: { waitlist: { labelKey: 'cta.inline.joinWaitlist', href: config.waitlistUrl, variant: 'outline' as const },
               live: { labelKey: 'cta.inline.getStarted', href: config.signupUrl, variant: 'primary' as const } },
  };

  const modeConfig = isLive ? 'live' : 'waitlist';
  return base[placement][modeConfig as keyof typeof base[typeof placement]];
}

/**
 * Returns navigation items for the current launch mode.
 * Waitlist mode hides Log in and any link to /app, /login, /signup.
 * Live mode shows them.
 */
export function getNavItems(): Array<{ labelKey: string; href: string; hiddenInWaitlist?: boolean }> {
  const config = getLaunchConfig();
  const isLive = getLaunchConfig().mode === 'live';

  return [
    { labelKey: 'nav.howItWorks', href: '/how-it-works' },
    { labelKey: 'nav.examples', href: '/examples', hiddenInWaitlist: true },
    { labelKey: 'nav.pricing', href: '/pricing', hiddenInWaitlist: true },
    { labelKey: 'nav.faq', href: '/faq', hiddenInWaitlist: true },
    { labelKey: 'nav.contact', href: '/contact', hiddenInWaitlist: true },
    { labelKey: 'nav.login', href: '/login', hiddenInWaitlist: !config.flags.showLanguageSelector ? false : !isLive },
    { labelKey: 'nav.signup', href: config.signupUrl, hiddenInWaitlist: !isLive },
  ].filter((item) => !item.hiddenInWaitlist || isLive);
}

/**
 * Returns whether the main application is open for general access.
 * In waitlist mode: false (app is behind early access).
 * In live mode: true.
 */
export function isAppOpen(): boolean {
  return getLaunchConfig().mode === 'live';
}

/**
 * Determines if a user can enter the app based on launch mode and email allowlist.
 * In live mode: always true.
 * In waitlist mode: true only if email is in the early access allowlist.
 * @param email - User's email (normalized to lowercase)
 */
export function canEnterApp(email: string): boolean {
  const config = getLaunchConfig();
  if (config.mode === 'live') return true;
  if (!config.earlyAccessAllowlistEnabled) return false;
  const normalized = email.trim().toLowerCase();
  return config.earlyAccessAllowlist.has(normalized);
}

/**
 * Returns whether the app is in waitlist mode.
 */
export function isWaitlistMode(): boolean {
  return getLaunchConfig().mode === 'waitlist';
}

/**
 * Returns whether the app is in live mode.
 */
export function isLiveMode(): boolean {
  return getLaunchConfig().mode === 'live';
}

// ---------------------------------------------------------------------------
// Client-Safe Exports (these functions use inlined config at build time)
// ---------------------------------------------------------------------------

/**
 * Client-safe version of getCta - uses inlined config.
 * In client components, import from '@/config/launch-client'.
 */
export function getClientCta(placement: 'header' | 'footer' | 'hero' | 'inline' = 'header') {
  // This will be replaced at build time with inlined values
  // The actual implementation is in a separate client entry point
  return getCta(placement);
}

/**
 * Client-safe nav items.
 */
export function getClientNavItems() {
  return getNavItems();
}

/**
 * Client-safe app open check.
 */
export function isClientAppOpen(): boolean {
  return isAppOpen();
}

/**
 * Client-safe early access check.
 */
export function canClientEnterApp(email: string): boolean {
  return canEnterApp(email);
}