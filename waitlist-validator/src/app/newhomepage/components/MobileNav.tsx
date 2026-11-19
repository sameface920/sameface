"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { getLaunchConfig } from "@/config/launch-client";
import { getMarketingNavItems, getCtaConfig } from "@/config/marketing-routes";
import styles from "./MobileNav.module.css";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: Array<{ labelKey: string; href: string; hiddenInWaitlist?: boolean }>;
  waitlistMode: boolean;
}

export function MobileNav({
  isOpen,
  onClose,
  navItems,
  waitlistMode,
}: MobileNavProps) {
  const config = getLaunchConfig();
  const ctaConfig = {
    waitlist: { labelKey: 'cta.waitlist.join', href: process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist', variant: 'primary' as const },
    live: { labelKey: 'cta.live.getStarted', href: process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup', variant: 'primary' as const },
  };

  const cta = ctaConfig[config.mode === 'live' ? 'live' : 'waitlist'];

  return (
    <>
      {/* Overlay */}
      <div
        className={styles.overlay}
        onClick={() => {}}
        aria-hidden="true"
      />

      {/* Mobile Menu Panel */}
      <aside
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-menu-title"
      >
        <div className={styles.panelInner}>
          <header className={styles.header}>
            <h2 id="mobile-menu-title" className={styles.title}>
              Menu
            </h2>
            <button
              className={styles.closeButton}
              onClick={() => {}}
              aria-label="Close menu"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
                className={styles.closeIcon}
              >
                <path d="M18 6L6 18M6 6l12 12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </header>

          <nav className={styles.nav} aria-label="Mobile navigation">
            <ul className={styles.navList} role="list">
              {navItems.map((item) => (
                <li key={item.href} className={styles.navItem}>
                  <a
                    href={item.href}
                    className={styles.navLink}
                  >
                    {item.labelKey}
                  </a>
                </li>
              ))}

              <li className={styles.ctaItem}>
                <a
                  href={config.mode === 'live' ? (process.env.NEXT_PUBLIC_SIGNUP_URL || 'https://sameface.in/signup') : (process.env.NEXT_PUBLIC_WAITLIST_URL || 'https://sameface.in/waitlist')}
                  className={`mobile-cta ${config.mode === 'live' ? 'primary' : 'primary'}`}
                >
                  {config.mode === 'live' ? 'Get started' : 'Join waitlist'}
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </aside>

      {/* Overlay backdrop */}
      <div
        className={styles.overlay}
        aria-hidden="true"
      />
    </>
  );
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live' ? 'live' : 'waitlist',
  };
}

function getMarketingNavItems(waitlistMode: boolean) {
  const routes = {
    howItWorks: '/newhomepage/how-it-works',
    examples: '/newhomepage/examples',
    pricing: '/newhomepage/pricing',
    faq: '/newhomepage/faq',
    contact: '/newhomepage/contact',
  };

  return [
    { labelKey: 'nav.howItWorks', href: '/newhomepage/how-it-works' },
    { labelKey: 'nav.examples', href: '/newhomepage/examples', hiddenInWaitlist: true },
    { labelKey: 'nav.pricing', href: '/newhomepage/pricing', hiddenInWaitlist: true },
    { labelKey: 'nav.faq', href: '/newhomepage/faq', hiddenInWaitlist: true },
    { labelKey: 'nav.contact', href: '/newhomepage/contact', hiddenInWaitlist: true },
  ].filter((item) => !item.hiddenInWaitlist || !waitlistMode);
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === 'live' ? 'live' : 'waitlist',
  };
}