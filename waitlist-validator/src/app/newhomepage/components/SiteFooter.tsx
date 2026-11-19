"use client";

import React from "react";
import Link from "next/link";
import { getLaunchConfig } from "@/config/launch-client";
import { getFooterNavItems, getCtaConfig } from "@/config/marketing-routes";
import { SfThemeToggle } from "@/components/sf/SfThemeToggle";
import { SfLogo } from "@/components/sf/SfLogo";
import styles from "./SiteFooter.module.css";

interface SiteFooterProps {
  waitlistMode: boolean;
}

export function SiteFooter({ waitlistMode }: SiteFooterProps) {
  const config = getLaunchConfig();
  const waitlistMode = config.mode === 'waitlist';
  const footerNavItems = getFooterNavItems();
  const ctaConfig = getCtaConfig(waitlistMode);
  const cta = ctaConfig.footer[config.mode === 'live' ? 'live' : 'waitlist'];

  const currentYear = new Date().getFullYear();
  const companyName = "Sameface AI Studio"; // TODO: from config
  const supportEmail = "support@sameface.ai"; // TODO: from config
  const grievanceContact = "grievance@sameface.ai"; // TODO: from config

  const socialLinks = [
    { label: "Twitter", href: "https://twitter.com/samefaceai", icon: "twitter" },
    { label: "GitHub", href: "https://github.com/sameface", icon: "github" },
    { label: "LinkedIn", href: "https://linkedin.com/company/sameface", icon: "linkedin" },
    { label: "Discord", href: "https://discord.gg/sameface", icon: "discord" },
  ].filter((link) => link.href);

  const socialIcons = {
    twitter: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.58 3v.74l-.01.03A12.6 12.6 0 0 1 4.25 9a4.52 4.52 0 0 0-1.35 2.27 4.5 4.5 0 0 0-.15 2c0 3.21 2.25 5.88 5.12 6.32a4.76 4.76 0 0 1-2.1-.3c-.05.2-.07.4-.07.61 0 2.12 1.23 3.87 2.94 4.72a4.62 4.62 0 0 1-1.6.4c-.08 0-.15 0-.13-.01 1.37.84 2.53 1.35 4.71 1.48a10.58 10.58 0 0 1-6.67 2c.1-.07.21-.16.12-.22s-.1-.16-.11-.18a12.6 10.58 0 0 0 5.54 1.94 10.55 10.55 0 0 0 5.62-1.73c-.2.4-.8.65-1.21.72a5.08 5.08 0 0 1-1.6-.5 4.63 4.63 0 0 1 2-2.64 9.46 9.46 0 0 0 2.53-1.11" />
      </svg>
    ),
    github: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 0C4.58 0 0 4.58 0 10.58c0 4.42 2.87 8.17 6.84 9.5.5.08.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.9-.62.07-.59.07-.59 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.08 1.79.2.52-.41 1.08-.82 1.33-1.8-.2-4.3-.7-4.3-4.02 0-.94.32-1.67.92-2.26-.09-.21-.4-.99.2-1.89 0 0 .82-.93 2.58 1.03A10.5 10.5 0 0112 5.8c1.98-.4 4.02-.63 6.1-.63s4.12.23 6.1.63c1.66-1.34 2.92-1.93 2.58-2.26z"/>
      </svg>
    ),
    linkedin: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.853-3.037-1.854 0-2.137 1.445-2.137 2.94v5.665H9.35v-6h-2.16v-1.5h2.16v-1.5c0-2.74 1.48-3.55 3.55-3.55 1.01 0 1.89.18 2.43.26v1.78h-1.67c-.15-.4-.65-1.05-1.62-1.05-1.62 0-2.32 1.04-2.32 2.07v1.98H7.92v6h3.55Z"/>
      </svg>
    ),
    discord: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.106.006c-.422.07-.84.146-1.26.247a17.77 17.77 0 0 0-5.192 0 19.72 19.72 0 0 0-5.535 5.27.075.075 0 0 1-.007.133 11.26 11.26 0 0 1-1.623 2.43.076.076 0 0 1-.089.012 10.19 10.19 0 0 1-.48.064 47.22 47.22 0 0 1-3.518-.306.077.077 0 0 0-.048.114 10.28 10.28 0 0 1-4.17 5.085.074.074 0 0 1-.09.09 13.52 13.52 0 0 1-2.416 2.12.077.077 0 0 1-.139-.007c-1.734-.81-3.456-1.9-4.958-3.405a.07.07 0 0 1-.006-.105 10.18 10.18 0 0 1 4.03-5.41.077.077 0 0 1 .057-.121 19.74 19.74 0 0 1 6.147-5.482.077.077 0 0 0 .013-.104 10.41 10.41 0 0 1 4.59-4.76.074.074 0 0 1 .089-.008c2.33 1.09 4.352 2.52 5.84 4.24a.07.07 0 0 1 .077.086 15.29 15.29 0 0 1-2.53 5.54.077.077 0 0 0-.032.117 12.28 12.28 0 0 1-4.027 2.725.077.077 0 0 0-.14-.025 15.7 15.7 0 0 0-2.22-.692.074.074 0 0 1-.1-.022c-4.665 4.535-10.94 4.667-13.025 1.11a.07.07 0 0 0-.06-.04c-3.07 2.27-5.36 5.76-5.36 9.06 0 1.26.12 2.4.34 3.52a.29.29 0 0 0 .1.127c4.44 3.43 7.54 5.7 8.43 5.9.466.065.75.08.87-.03a.48.48 0 0 0 .15-.28 1.78-3.68 1.65-5.23.16-6.76-.02-.15-.055-.27-.14-.27-.14-.2-.02-.3-.04-.25-.05-.17-.06-.1-.05-.07-.04-.06-.04-.07-.03-.06-.04-.06-.03-.06-.02-.04-.02-.03-.03-.04-.04-.04-.04-.03-.03-.04-.03-.02-.04-.03-.02-.02-.02-.01-.01-.01.01z"/>
      </svg>
    ),
    discord: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.106.006c-.422.07-.84.146-1.26.247a17.77 17.77 0 0 0-5.192 0 19.72 19.72 0 0 0-5.535 5.27.075.075 0 0 1-.007.133 11.26 11.26 0 0 1-1.623 2.43.076.076 0 0 1-.089.012 10.19 10.19 0 0 1-.48.064 47.22 47.22 0 0 1-3.518-.306.077.077 0 0 0-.048.114 10.28 10.28 0 0 1-4.17 5.085.074.074 0 0 1 .089-.008c2.33 1.09 4.352 2.52 5.84 4.24a.07.07 0 0 1 .077.086 15.29 15.29 0 0 1-2.53 5.54.077.077 0 0 0-.032.117 12.28 12.28 0 0 1-4.027 2.725.077.077 0 0 0-.14-.025 15.7 15.7 0 0 0-2.22-.692.074.074 0 0 1-.1-.022c-4.665 4.535-10.94 4.667-13.025 1.11a.07.07 0 0 0-.06-.04c-3.07 2.27-5.36 5.76-5.36 9.06 0 1.26.12 2.4.34 3.52a.29.29 0 0 0 .1.127c4.44 3.43 7.54 5.7 8.43 5.9.466.065.75.08.87-.03a.48.48 0 0 0 .15-.28 1.78-3.68 1.65-5.23.16-6.76-.02-.15-.055-.27-.14-.27-.14-.2-.02-.3-.04-.25-.05-.17-.06-.1-.05-.07-.04-.07-.04-.06-.04-.07-.03-.06-.04-.06-.03-.06-.02-.04-.02-.03-.03-.04-.04-.04-.04-.03-.03-.04-.03-.02-.04-.03-.02-.02-.02-.01-.01-.01.01z"/>
      </svg>
    ),
  };

  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Brand column */}
          <div className={styles.brandColumn}>
            <Link href="/" className={styles.logoLink} aria-label="Sameface home">
              <SfLogo className={styles.logo} />
              <span className={styles.logoText}>Sameface</span>
            </Link>
            <p className={styles.tagline}>
              AI cartoon video studio with locked character consistency.
            </p>
            <div className={styles.socialLinks} role="list" aria-label="Social links">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className={styles.socialLink}
                  aria-label={link.label}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {socialIcons[link.icon]}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation columns */}
          <nav className={styles.navSection} aria-label="Footer navigation">
            {footerNavItems.map((section) => (
              <div key={section.section} className={styles.navColumn}>
                <h3 className={styles.navTitle}>
                  {section.section}
                </h3>
                <ul className={styles.navList} role="list">
                  {section.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={styles.navLink}
                        rel={item.external ? "noopener noreferrer" : undefined}
                        target={item.external ? "_blank" : undefined}
                      >
                        {item.labelKey}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          {/* Legal & Contact column */}
          <div className={styles.legalColumn}>
            <div className={styles.legalItem}>
              <a
                href={`mailto:${supportEmail}`}
                className={styles.legalLink}
              >
                {supportEmail}
              </a>
            </div>
            <div className={styles.legalItem}>
              <a
                href={MARKETING_ROUTES.privacy}
                className={styles.legalLink}
              >
                Privacy Policy
              </a>
            </div>
            <div className={styles.legalItem}>
              <a
                href={MARKETING_ROUTES.terms}
                className={styles.legalLink}
              >
                Terms of Service
              </a>
            </div>
            <div className={styles.legalItem}>
              <a
                href={MARKETING_ROUTES.cookies}
                className={styles.legalLink}
              >
                Cookie Policy
              </a>
            </div>

            {/* Language & Theme toggles */}
            <div className={styles.bottomActions}>
              <SfThemeToggle />
              <select
                className={styles.languageSelect}
                aria-label="Select language"
                defaultValue="en"
                onChange={(e) => {
                  // TODO: implement language switching
                }}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="es">Español</option>
              </select>
            </div>

            <p className={styles.copyright}>
              © {currentYear} {companyName}. All rights reserved.
            </p>
          </div>
        </div>

        {/* Footer CTA strip */}
        <div className={styles.ctaStrip}>
          <p className={styles.ctaText}>
            {waitlistMode ? "Join the waitlist for early access" : "Ready to start creating?"}
          </p>
          <Link
            href={cta.href}
            className={`${styles.ctaButton} ${styles[cta.variant]}`}
            aria-label={cta.labelKey}
          >
            {cta.labelKey}
          </Link>
        </div>
      </div>
    </footer>
  );
}