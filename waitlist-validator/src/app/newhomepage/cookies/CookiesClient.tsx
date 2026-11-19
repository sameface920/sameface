"use client";

import React from "react";
import Link from "next/link";
import { getLaunchConfig } from "@/config/launch-client";
import styles from "./LegalClient.module.css";

interface LegalClientProps {
  title: string;
  description: string;
  contentKey: string;
  children: React.ReactNode;
}

export default function CookiesClient({ title, description, contentKey, children }: LegalClientProps) {
  const config = getLaunchConfig();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Cookie Policy</h1>
          <p className={styles.description}>Last updated: January 15, 2025</p>
        </header>

        <div className={styles.content}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>1. What Are Cookies</h2>
            <p>Cookies are small text files stored on your device when you visit a website. They help us provide, protect, and improve our services.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>2. Types of Cookies We Use</h2>
            <ul className={styles.list}>
              <li><strong>Essential Cookies:</strong> Required for the website to function (authentication, security, session management). Cannot be disabled.</li>
              <li><strong>Analytics Cookies:</strong> Help us understand how visitors use our site (pages visited, time spent, errors). We use anonymized data.</li>
              <li><strong>Preference Cookies:</strong> Remember your preferences (theme, language, region) for a personalized experience.</              <li><strong>Marketing Cookies:</strong> Used to deliver relevant ads and measure campaign effectiveness (only with consent).</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>3. Third-Party Cookies</h2>
            <p>We use third-party services that may set cookies:</p>
            <ul className={styles.list}>
              <li><strong>Analytics:</strong> Vercel Analytics, Google Analytics (anonymized).</li>
              <li><strong>Authentication:</strong> Firebase Auth (session management).</li>
              <li><strong>Payments:</strong> Stripe (payment processing).</li>
              <li><strong>Communications:</strong> SendGrid (transactional emails), Intercom (support chat).</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>4. Cookie Consent</h2>
            <p>Non-essential cookies are only set after your explicit consent via our cookie banner. You can withdraw consent at any time via our <a href="/cookies" className={styles.link}>Cookie Settings</a> page.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Managing Cookies</h2>
            <p>You can control cookies through your browser settings:</p>
            <ul className={styles.list}>
              <li>Block all cookies (may break site functionality)</li>
              <li>Block third-party cookies only</li>
              <li>Clear cookies on browser close</li>
              <li>View and delete specific cookies</li>
            </ul>
            <p>For instructions, visit your browser's help pages or <a href="https://www.aboutcookies.org/" className={styles.link} target="_blank" rel="noopener noreferrer">aboutcookies.org</a>.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>6. Cookie Details</h2>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.tableHeader}>Name</th>
                  <th className={styles.tableHeader}>Purpose</th>
                  <th className={styles.tableHeader}>Type</th>
                  <th className={styles.tableHeader}>Duration</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className={styles.tableCell}>__session</td>
                  <td className={styles.tableCell}>Authentication session</td>
                  <td className={styles.tableCell}>Essential</td>
                  <td className={styles.tableCell}>Session</td>
                </tr>
                <tr>
                  <td className={styles.tableCell}>sf-theme</td>
                  <td className={styles.tableCell}>Theme preference</td>
                  <td className={styles.tableCell}>Preference</td>
                  <td className={styles.tableCell}>1 year</td>
                </tr>
                <tr>
                  <td className={styles.tableCell}>_ga / _ga_*</td>
                  <td className={styles.tableCell}>Analytics (Google Analytics)</td>
                  <td className={styles.tableCell}>Analytics</td>
                  <td className={styles.tableCell}>13 months</td>
                </tr>
                <tr>
                  <td className={styles.tableCell}>_stripe_mid / _stripe_sid</td>
                  <td className={styles.tableCell}>Payment fraud prevention</td>
                  <td className={styles.tableCell}>Essential</td>
                  <td className={styles.tableCell}>1 year / 30 min</td>
                </tr>
                <tr>
                  <td className={styles.tableCell}>intercom-*-</td>
                  <td className={styles.tableCell}>Intercom support chat</td>
                  <td className={styles.tableCell}>Functional</td>
                  <td className={styles.tableCell}>Session / 1 year</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className={styles.list}>
              <li>Access and delete your cookie data</li>
              <li>Withdraw consent for non-essential cookies</li>
              <li>Request information about data collected</li>
              <li>Lodge a complaint with a supervisory authority</li>
            </ul>
            <p>Contact us at <a href="mailto:privacy@sameface.ai" className={styles.link}>privacy@sameface.ai</a> to exercise your rights.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>6. Changes to This Policy</h2>
            <p>We may update this policy with 30 days' notice. Continued use constitutes acceptance of changes.
          </section>

          <div className={styles.footer}>
            <p className={styles.updatedNote}>Last updated: January 15, 2025</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
  };
}