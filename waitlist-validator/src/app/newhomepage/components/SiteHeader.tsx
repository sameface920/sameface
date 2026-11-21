"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import SfThemeToggle from "../../../../components/sf/SfThemeToggle";
import SfLogo from "../../../../components/sf/SfLogo";
import { getLaunchConfig } from "../../../../config/launch-client";
import { getMarketingNavItems, getCtaConfig } from "../../../../config/marketing-routes";
import { usePathname } from "next/navigation";
import styles from "./SiteHeader.module.css";

interface SiteHeaderProps {
  navItems: Array<{ labelKey: string; href: string; hiddenInWaitlist?: boolean }>;
  waitlistMode: boolean;
  showInceptionBadge: boolean;
}

export function SiteHeader({
  navItems: navItemsProp,
  waitlistMode,
  showInceptionBadge,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const config = getLaunchConfig();
  const isWaitlistMode = config.mode === "waitlist";

  const cta = {
    waitlist: { labelKey: "Join Waitlist", href: process.env.NEXT_PUBLIC_WAITLIST_URL || "https://sameface.in/waitlist", variant: "primary" as const },
    live: { labelKey: "Get Started", href: process.env.NEXT_PUBLIC_SIGNUP_URL || "https://sameface.in/signup", variant: "primary" as const },
  }[config.mode === "live" ? "live" : "waitlist"];

  const navItems = navItemsProp.length > 0 ? navItemsProp : getMarketingNavItems(isWaitlistMode);

  // Scroll detection with IntersectionObserver for performance
  useEffect(() => {
    const sentinel = document.createElement("div");
    sentinel.style.height = "1px";
    sentinel.style.position = "absolute";
    sentinel.style.top = "0";
    sentinel.style.left = "0";
    sentinel.style.right = "0";
    sentinel.style.pointerEvents = "none";
    sentinel.setAttribute("aria-hidden", "true");
    if (headerRef.current) {
      headerRef.current.insertBefore(sentinel, headerRef.current.firstChild);
    }

    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { root: null, rootMargin: "0px", threshold: 0 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && mobileMenuOpen) setMobileMenuOpen(false);
  };

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header
      ref={headerRef}
      className={`${styles.header} ${scrolled ? styles.scrolled : ""} ${mobileMenuOpen ? styles.mobileOpen : ""}`}
      role="banner"
    >
      <div className={styles.headerInner}>
        {/* Brand Logo */}
        <Link href="/newhomepage" className={styles.logoLink} aria-label="Sameface home">
          <SfLogo size={36} className={styles.logo} />
          <span className={styles.logoText}>Sameface</span>
          {showInceptionBadge && (
            <span className={styles.inceptionBadge} aria-label="NVIDIA Inception member">
              <svg viewBox="0 0 120 32" fill="none" aria-hidden="true" className={styles.inceptionSvg}>
                <path d="M0 0h120v32H0z" fill="#76B900" />
                <path d="M15 8h90v16H15V8z" fill="#000" />
                <text x="60" y="20" fontFamily="Arial, sans-serif" fontSize="11" fontWeight="bold" fill="#76B900" textAnchor="middle">INCEPTION</text>
              </svg>
            </span>
          )}
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.nav} aria-label="Main navigation" role="navigation">
          <ul className={styles.navList} role="list">
            {navItems.map((item) => (
              <li key={item.href} className={styles.navItem}>
                <Link
                  href={item.href}
                  className={styles.navLink}
                  aria-current={pathname === item.href ? "location" : undefined}
                >
                  {item.labelKey}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Actions */}
        <div className={styles.actions}>
          <SfThemeToggle className={styles.themeToggle} />

          {/* CTA Button */}
          <Link
            href={cta.href}
            className={`${styles.cta} ${styles[cta.variant]}`}
            aria-label={cta.labelKey}
          >
            {cta.labelKey}
            <motion.span
              className={styles.ctaArrow}
              initial={{ x: 0 }}
              animate={{ x: [0, 4, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            >
              →
            </motion.span>
          </Link>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className={styles.mobileMenuButton}
          >
            <span className={styles.hamburger} aria-hidden="true">
              <span className={`${styles.hamburgerLine} ${mobileMenuOpen ? styles.hamburgerLineOpen1 : ""}`} />
              <span className={`${styles.hamburgerLine} ${mobileMenuOpen ? styles.hamburgerLineOpen2 : ""}`} />
              <span className={`${styles.hamburgerLine} ${mobileMenuOpen ? styles.hamburgerLineOpen3 : ""}`} />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-menu"
            className={styles.mobileMenu}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <div className={styles.mobileMenuInner}>
              <div className={styles.mobileMenuHeader}>
                <h2 id="mobile-menu-title" className={styles.mobileMenuTitle}>Menu</h2>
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
                      href={cta.href}
                      className={`${styles.mobileCta} ${styles[cta.variant]}`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {cta.labelKey}
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}