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

// Inline getter functions - evaluated at first use, not module load
export function getLaunchMode(): 'waitlist' | 'live' {
  return (process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live' ? 'live' : 'waitlist') as 'waitlist' | 'live';
}
export function getWaitlistUrl(): string {
  return process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist';
}
export function getAppUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL || 'https://sameface.in/app';
}
export function getSignupUrl(): string {
  return process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup';
}
export function getLoginUrl(): string {
  return process.env.NEXT_PUBLIC_LOGIN_URL || 'https://sameface.in/login';
}
export function getAnnouncementEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ANNOUNCEMENT_ENABLED === 'true';
}
export function getShowInceptionBadge(): boolean {
  return process.env.NEXT_PUBLIC_SHOW_INCEPTION_BADGE === 'true';
}

// LaunchMode type (inline — no separate ./launch module needed)
export type LaunchMode = 'waitlist' | 'live';

// Re-export resolver functions (these will use the getter functions above)
export function getCta(placement: 'header' | 'footer' | 'hero' | 'inline' = 'header') {
  const isLive = getLaunchMode() === 'live';
  const waitlistUrl = getWaitlistUrl();
  const signupUrl = getSignupUrl();

  const base = {
    header: {
      waitlist: { labelKey: 'cta.waitlist.join', href: getWaitlistUrl(), variant: 'primary' as const },
      live: { labelKey: 'cta.live.getStarted', href: getSignupUrl(), variant: 'primary' as const },
    },
    footer: {
      waitlist: { labelKey: 'cta.waitlist.join', href: getWaitlistUrl(), variant: 'secondary' as const },
      live: { labelKey: 'cta.live.getStarted', href: getSignupUrl(), variant: 'primary' as const },
    },
    hero: {
      waitlist: { labelKey: 'cta.hero.joinWaitlist', href: getWaitlistUrl(), variant: 'primary' as const },
      live: { labelKey: 'cta.hero.getStarted', href: getSignupUrl(), variant: 'primary' as const },
    },
    inline: {
      waitlist: { labelKey: 'cta.inline.joinWaitlist', href: getWaitlistUrl(), variant: 'outline' as const },
      live: { labelKey: 'cta.inline.getStarted', href: getSignupUrl(), variant: 'primary' as const },
    },
  };

  const modeConfig = getLaunchMode() === 'live' ? 'live' : 'waitlist';
  return base[placement][modeConfig as keyof typeof base[typeof placement]];
}

export function getNavItems() {
  const isLive = getLaunchMode() === 'live';

  return [
    { labelKey: 'nav.howItWorks', href: '/how-it-works' },
    { labelKey: 'nav.examples', href: '/examples', hiddenInWaitlist: true },
    { labelKey: 'nav.pricing', href: '/pricing', hiddenInWaitlist: true },
    { labelKey: 'nav.faq', href: '/faq', hiddenInWaitlist: true },
    { labelKey: 'nav.contact', href: '/contact', hiddenInWaitlist: true },
    { labelKey: 'nav.login', href: '/login', hiddenInWaitlist: !isLive },
    { labelKey: 'nav.signup', href: getSignupUrl(), hiddenInWaitlist: !isLive },
  ].filter((item) => !item.hiddenInWaitlist || isLive);
}

export function isAppOpen(): boolean {
  return getLaunchMode() === 'live';
}

export function isWaitlistMode(): boolean {
  return getLaunchMode() === 'waitlist';
}

export function isLiveMode(): boolean {
  return getLaunchMode() === 'live';
}

/**
 * Client-safe early access check.
 * Note: In client, we can't access the server allowlist.
 * This always returns true in live mode, false in waitlist mode.
 * Server-side check in provisioning is the source of truth.
 */
export function canClientEnterApp(email: string): boolean {
  if (getLaunchMode() === 'live') return true;
  // In waitlist mode, client can't check allowlist - server is source of truth
  return false;
}

// Back-compat constants (lazily evaluated at first access via Object.defineProperty)
const _launchMode = { get value() { return getLaunchMode(); } };
const _waitlistUrl = { get value() { return getWaitlistUrl(); } };
const _appUrl = { get value() { return getAppUrl(); } };
const _signupUrl = { get value() { return getSignupUrl(); } };
const _loginUrl = { get value() { return getLoginUrl(); } };
const _announcementEnabled = { get value() { return getAnnouncementEnabled(); } };
const _showInceptionBadge = { get value() { return getShowInceptionBadge(); } };

// Export as constants using Object.defineProperty for lazy evaluation
Object.defineProperty(exports, 'LAUNCH_MODE', { get: () => _launchMode.value, configurable: true, enumerable: true });
Object.defineProperty(exports, 'WAITLIST_URL', { get: () => _waitlistUrl.value, configurable: true, enumerable: true });
Object.defineProperty(exports, 'APP_URL', { get: () => _appUrl.value, configurable: true, enumerable: true });
Object.defineProperty(exports, 'SIGNUP_URL', { get: () => _signupUrl.value, configurable: true, enumerable: true });
Object.defineProperty(exports, 'LOGIN_URL', { get: () => _loginUrl.value, configurable: true, enumerable: true });
Object.defineProperty(exports, 'ANNOUNCEMENT_ENABLED', { get: () => _announcementEnabled.value, configurable: true, enumerable: true });
Object.defineProperty(exports, 'SHOW_INCEPTION_BADGE', { get: () => _showInceptionBadge.value, configurable: true, enumerable: true });
Object.defineProperty(exports, 'SHOW_LANGUAGE_SELECTOR', { value: false, configurable: true, enumerable: true });
Object.defineProperty(exports, 'SHOW_THEME_TOGGLE', { value: true, configurable: true, enumerable: true });

// LaunchMode type (inline — no separate ./launch module needed)
export type LaunchMode = 'waitlist' | 'live';

// Re-export resolver functions (these will use the getter functions above)
export function getCta(placement: 'header' | 'footer' | 'hero' | 'inline' = 'header') {
  const isLive = getLaunchMode() === 'live';
  const waitlistUrl = getWaitlistUrl();
  const signupUrl = getSignupUrl();

  const base = {
    header: {
      waitlist: { labelKey: 'cta.waitlist.join', href: getWaitlistUrl(), variant: 'primary' as const },
      live: { labelKey: 'cta.live.getStarted', href: getSignupUrl(), variant: 'primary' as const },
    },
    footer: {
      waitlist: { labelKey: 'cta.waitlist.join', href: getWaitlistUrl(), variant: 'secondary' as const },
      live: { labelKey: 'cta.live.getStarted', href: getSignupUrl(), variant: 'primary' as const },
    },
    hero: {
      waitlist: { labelKey: 'cta.hero.joinWaitlist', href: getWaitlistUrl(), variant: 'primary' as const },
      live: { labelKey: 'cta.hero.getStarted', href: getSignupUrl(), variant: 'primary' as const },
    },
    inline: {
      waitlist: { labelKey: 'cta.inline.joinWaitlist', href: getWaitlistUrl(), variant: 'outline' as const },
      live: { labelKey: 'cta.inline.getStarted', href: getSignupUrl(), variant: 'primary' as const },
    },
  };

  const modeConfig = getLaunchMode() === 'live' ? 'live' : 'waitlist';
  return base[placement][modeConfig as keyof typeof base[typeof placement]];
}

export function getNavItems() {
  const isLive = getLaunchMode() === 'live';

  return [
    { labelKey: 'nav.howItWorks', href: '/how-it-works' },
    { labelKey: 'nav.examples', href: '/examples', hiddenInWaitlist: true },
    { labelKey: 'nav.pricing', href: '/pricing', hiddenInWaitlist: true },
    { labelKey: 'nav.faq', href: '/faq', hiddenInWaitlist: true },
    { labelKey: 'nav.contact', href: '/contact', hiddenInWaitlist: true },
    { labelKey: 'nav.login', href: '/login', hiddenInWaitlist: !isLive },
    { labelKey: 'nav.signup', href: getSignupUrl(), hiddenInWaitlist: !isLive },
  ].filter((item) => !item.hiddenInWaitlist || isLive);
}

export function isAppOpen(): boolean {
  return getLaunchMode() === 'live';
}

export function isWaitlistMode(): boolean {
  return getLaunchMode() === 'waitlist';
}

export function isLiveMode(): boolean {
  return getLaunchMode() === 'live';
}

/**
 * Client-safe early access check.
 * Note: In client, we can't access the server allowlist.
 * This always returns true in live mode, false in waitlist mode.
 * Server-side check in provisioning is the source of truth.
 */
export function canClientEnterApp(email: string): boolean {
  if (getLaunchMode() === 'live') return true;
  // In waitlist mode, client can't check allowlist - server is source of truth
  return false;
}