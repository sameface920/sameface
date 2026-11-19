"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { SfThemeToggle } from "@/components/sf/SfThemeToggle";
import { SfLogo } from "@/components/sf/SfLogo";
import { getLaunchConfig } from "@/config/launch-client";
import { getMarketingNavItems } from "@/config/marketing-routes";
import { getCtaConfig } from "@/config/marketing-routes";
import { usePathname } from "next/navigation";
import styles from "./SiteHeader.module.css";

interface SiteHeaderProps {
  navItems: Array<{ labelKey: string; href: string; hiddenInWaitlist?: boolean }>;
  waitlistMode: boolean;
  showInceptionBadge: boolean;
}

export function SiteHeader({
  navItems,
  waitlistMode,
  showInceptionBadge,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLHeaderElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const config = getLaunchConfig();
  const waitlistMode = config.mode === 'waitlist';
  const ctaConfig = getLaunchConfig().mode === 'live' ? 'live' : 'waitlist';
  const ctaConfigMap = {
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

  const cta = ctaConfigMap.header[config.mode === 'live' ? 'live' : 'waitlist'];

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLHeaderElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // IntersectionObserver for sticky elevation
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setScrolled(!entry.isIntersecting);
      },
      {
        root: null,
        rootMargin: `-${getHeaderHeight()}px 0px 0px 0px`,
        threshold: 0,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const getHeaderHeight = () => {
    if (headerRef.current) {
      return headerRef.current.offsetHeight;
    }
    return 72; // fallback
  };

  // Handle scroll for reduced motion
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape' && mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const navItems = getMarketingNavItems(true);

  const cta = {
    waitlist: { labelKey: 'cta.waitlist.join', href: process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist', variant: 'primary' as const },
    live: { labelKey: 'cta.live.getStarted', href: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup', variant: 'primary' as const },
  };

  const ctaConfig = cta[config.mode === 'live' ? 'live' : 'waitlist'];

  return (
    <header
      ref={headerRef}
      className={`${styles.header} ${scrolled ? styles.scrolled : ''} ${mobileMenuOpen ? styles.mobileOpen : ''}`}
      role="banner"
    >
      {/* Sentinel for scroll detection */}
      <div ref={sentinelRef} className={styles.sentinel} aria-hidden="true" />

      <div className={styles.headerInner} role="banner">
        <div className={styles.brand}>
          <Link href="/" className={styles.logoLink} aria-label="Sameface home">
            <svg className={styles.logo} viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <circle cx="16" cy="16" r="16" fill="currentColor" />
              <path d="M10 16c0-3.314 2.686-6 6-6s6 2.686 6 6-2.686 6-6 6-6-2.686-6-6z" fill="white" />
              <circle cx="16" cy="16" r="4" fill="white" />
            </svg>
            <span className={styles.logoText}>Sameface</span>
          </Link>
        </div>

        <nav className={styles.nav} aria-label="Main navigation" role="navigation">
          <ul className={styles.navList} role="list">
            {navItems.map((item) => (
              <li key={item.href} className={styles.navItem}>
                <Link
                  href={item.href}
                  className={styles.navLink}
                  aria-current={pathname === item.href ? 'location' : undefined}
                >
                  {item.labelKey}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.actions}>
          <SfThemeToggle />

          {/* Language Selector - hidden when flag off */}
          {false && (
            <select
              className={styles.languageSelect}
              aria-label="Select language"
              defaultValue="en"
            >
              <option value="en">English</option>
            </select>
          )}

          {/* NVIDIA Inception Badge */}
          {showInceptionBadge && (
            <a
              href="https://www.nvidia.com/en-us/inception/"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inceptionBadge}
              aria-label="NVIDIA Inception Program member"
            >
              <img
                src="/brand/nvidia-inception-badge.png"
                alt="NVIDIA Inception Program member"
                width="80"
                height="32"
                loading="lazy"
              />
            </a>
          )}

          {/* CTA Button */}
          <Link
            href={cta.href}
            className={`${styles.cta} ${styles[cta.variant]}`}
            aria-label={cta.labelKey}
          >
            {cta.labelKey}
          </Link>

          {/* Mobile menu button */}
          <button
            className={styles.mobileMenuButton}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className={styles.mobileMenuButton}
          >
            <span className={styles.hamburger} aria-hidden="true">
              <span className={styles.hamburgerLine} />
              <span className={styles.hamburgerLine} />
              <span className={styles.hamburgerLine} />
            </span>
          </button>
        </div>

        {/* Mobile Menu Sheet */}
        {mobileMenuOpen && (
          <div
            id="mobile-menu"
            className={styles.mobileMenu}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
          >
            <div className={styles.mobileMenuInner}>
              <div className={styles.mobileMenuHeader}>
                <h2 id="mobile-menu-title" className={styles.mobileMenuTitle}>
                  Menu
                </h2>
                <button
                  className={styles.mobileMenuClose}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <nav className={styles.mobileNav} aria-label="Mobile navigation">
                <ul className={styles.mobileNavList}>
                  {navItems.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={styles.mobileNavLink}
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {item.labelKey}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href={ctaConfig.href}
                      className={`${styles.mobileCta} ${styles[ctaConfig.variant]}`}
                    >
                      {ctaConfig.labelKey}
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        )}
      </header>
    );
  }
}