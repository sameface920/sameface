/**
 * Client-Safe Launch Config
 *
 * This module contains ONLY the inlined build-time values.
 * DO NOT import server-only modules here.
 * The actual values are inlined at build time by Next.js.
 *
 * DO NOT import server-only modules here (no fs, no fs/promises, no node:crypto, etc.)
 */

'use client';

/** Returns a plain config object for components that need mode-awareness.
 * Safe for static generation - handles missing process.env gracefully. */
export function getLaunchConfig() {
  try {
    // These values are inlined at build time by Next.js
    // During static generation, process.env may not be fully available
    const mode = (process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live' ? 'live' : 'waitlist') as 'live' | 'waitlist';
    return {
      mode,
      announcement: {
        enabled: process.env.NEXT_PUBLIC_ANNOUNCEMENT_ENABLED === 'true',
        messageKey: process.env.NEXT_PUBLIC_ANNOUNCEMENT_MESSAGE || '',
        href: process.env.NEXT_PUBLIC_ANNOUNCEMENT_HREF || '',
      },
      flags: {
        showInceptionBadge: process.env.NEXT_PUBLIC_SHOW_INCEPTION_BADGE === 'true',
      },
    };
  } catch {
    // Fallback for static generation when process.env is not available
    return {
      mode: 'waitlist' as 'waitlist' | 'live',
      announcement: {
        enabled: false,
        messageKey: '',
        href: '',
      },
      flags: {
        showInceptionBadge: false,
      },
    };
  }
}

// Lazy-evaluated constants to avoid module-level process.env access during static generation
const getLaunchMode = () => (process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live' ? 'live' : 'waitlist') as 'waitlist' | 'live';
const getWaitlistUrl = () => process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist';
const getAppUrl = () => process.env.NEXT_PUBLIC_APP_URL || 'https://sameface.in/app';
const getSignupUrl = () => process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup';
const getLoginUrl = () => process.env.NEXT_PUBLIC_LOGIN_URL || 'https://sameface.in/login';
const getAnnouncementEnabled = () => process.env.NEXT_PUBLIC_ANNOUNCEMENT_ENABLED === 'true';
const getShowInceptionBadge = () => process.env.NEXT_PUBLIC_SHOW_INCEPTION_BADGE === 'true';

// Export lazy getters as constants (evaluated at first use, not module load)
export const LAUNCH_MODE: 'waitlist' | 'live' = getLaunchMode();
export const WAITLIST_URL: string = getWaitlistUrl();
export const APP_URL: string = getAppUrl();
export const SIGNUP_URL: string = getSignupUrl();
export const LOGIN_URL: string = getLoginUrl();
export const ANNOUNCEMENT_ENABLED: boolean = getAnnouncementEnabled();
export const SHOW_INCEPTION_BADGE: boolean = getShowInceptionBadge();
export const SHOW_LANGUAGE_SELECTOR: boolean = false;
export const SHOW_THEME_TOGGLE: boolean = true;

// LaunchMode type (inline — no separate ./launch module needed)
export type LaunchMode = 'waitlist' | 'live';

// Re-export resolver functions (these will use the inlined values above)
export function getCta(placement: 'header' | 'footer' | 'hero' | 'inline' = 'header') {
  const isLive = LAUNCH_MODE === 'live';
  const waitlistUrl = process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist';
  const signupUrl = process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup';

  const base = {
    header: {
      waitlist: { labelKey: 'cta.waitlist.join', href: process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist', variant: 'primary' as const },
      live: { labelKey: 'cta.live.getStarted', href: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup', variant: 'primary' as const },
    },
    footer: {
      waitlist: { labelKey: 'cta.waitlist.join', href: process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist', variant: 'secondary' as const },
      live: { labelKey: 'cta.live.getStarted', href: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup', variant: 'primary' as const },
    },
    hero: {
      waitlist: { labelKey: 'cta.hero.joinWaitlist', href: process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist', variant: 'primary' as const },
      live: { labelKey: 'cta.hero.getStarted', href: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup', variant: 'primary' as const },
    },
    inline: {
      waitlist: { labelKey: 'cta.inline.joinWaitlist', href: process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist', variant: 'outline' as const },
      live: { labelKey: 'cta.inline.getStarted', href: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup', variant: 'primary' as const },
    },
  };

  const modeConfig = (process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live') ? 'live' : 'waitlist';
  return base[placement][modeConfig as keyof typeof base[typeof placement]];
}

export function getNavItems() {
  const isLive = process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live';

  return [
    { labelKey: 'nav.howItWorks', href: '/how-it-works' },
    { labelKey: 'nav.examples', href: '/examples', hiddenInWaitlist: true },
    { labelKey: 'nav.pricing', href: '/pricing', hiddenInWaitlist: true },
    { labelKey: 'nav.faq', href: '/faq', hiddenInWaitlist: true },
    { labelKey: 'nav.contact', href: '/contact', hiddenInWaitlist: true },
    { labelKey: 'nav.login', href: '/login', hiddenInWaitlist: !isLive },
    { labelKey: 'nav.signup', href: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup', hiddenInWaitlist: !isLive },
  ].filter((item) => !item.hiddenInWaitlist || isLive);
}

export function isAppOpen(): boolean {
  return process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live';
}

export function isWaitlistMode(): boolean {
  return process.env.NEXT_PUBLIC_LAUNCH_MODE === 'waitlist';
}

export function isLiveMode(): boolean {
  return process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live';
}

/**
 * Client-safe early access check.
 * Note: In client, we can't access the server allowlist.
 * This always returns true in live mode, false in waitlist mode.
 * Server-side check in provisioning is the source of truth.
 */
export function canClientEnterApp(email: string): boolean {
  if (process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live') return true;
  // In waitlist mode, client can't check allowlist - server is source of truth
  return false;
}