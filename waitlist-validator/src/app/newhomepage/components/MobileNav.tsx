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
  const ctaConfig = getCtaConfig(waitlistMode);
  const cta = ctaConfig.footer[config.mode === 'live' ? 'live' : 'waitlist'];

  return (
    <>
      {/* Overlay */}
      <div
        className={styles.overlay}
        onClick={onClose}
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
              onClick={onClose}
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
                  <Link
                    href={item.href}
                    className={styles.navLink}
                    onClick={onClose}
                  >
                    {item.labelKey}
                  </Link>
                </li>
              ))}

              <li className={styles.ctaItem}>
                <Link
                  href={cta.href}
                  className={`${styles.mobileCta} ${styles[cta.variant]}`}
                  onClick={onClose}
                >
                  {cta.labelKey}
                </Link>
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