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

export default function TermsClient({ title, description, contentKey, children }: LegalClientProps) {
  const config = getLaunchConfig();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Terms of Service</h1>
          <p className={styles.description}>Last updated: January 15, 2025</p>
        </header>

        <div className={styles.content}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>1. Acceptance of Terms</h2>
            <p>By accessing or using Sameface AI Studio ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these Terms, you may not access the Service.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>2. Description of Service</h2>
            <p>Sameface AI Studio is an AI-powered animation platform that enables users to create consistent cartoon characters, generate videos with lip-sync in 120+ languages, and publish to multiple platforms.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>3. Accounts</h2>
            <ul className={styles.list}>
              <li>You must be at least 13 years old (or 16 in some jurisdictions) to create an account.</li>
              <li>You are responsible for maintaining the confidentiality of your account credentials.</li>
              <li>You must provide accurate and complete information when registering.</li>
              <li>You are responsible for all activity under your account.</li>
              <li>You must notify us immediately of any unauthorized use of your account.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>4. Subscriptions and Billing</h2>
            <ul className={styles.list}>
              <li>Paid plans are billed in advance on a monthly or annual basis.</li>
              <li>Subscriptions automatically renew unless cancelled before the renewal date.</li>
              <li>You may cancel at any time; cancellation takes effect at the end of the current billing period.</li>
              <li>Refunds are provided according to our Refund Policy.</li>
              <li>We may change pricing with 30 days' notice.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Intellectual Property</h2>
            <ul className={styles.list}>
              <li>You retain 100% ownership of all content you create using the Service.</li>
              <li>You grant us a license to host, store, process, and display your content solely for providing the Service.</li>
              <li>Our trademarks, logos, and branding may not be used without permission.</              </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Acceptable Use</h2>
            <p>You agree not to use the Service for:</p>
            <ul className={styles.list}>
              <li>Illegal activities or content that violates applicable laws.</li>
              <li>Generating harmful, abusive, or illegal content.</li>
              <li>Impersonating others or misrepresenting your identity.</li>
              <li>Attempting to reverse engineer, decompile, or extract our models.</li>
              <li>Interfering with the Service's operation or security.</li>
              <li>Training competing models using our output.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>6. Intellectual Property Rights</h2>
            <p>You retain 100% ownership of all content you create using the Service. We claim no ownership over your characters, videos, scripts, or other creations.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>7. Termination</h2>
            <p>We may suspend or terminate your access to the Service immediately, without prior notice, for breach of these Terms. Upon termination, your right to use the Service ceases immediately.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>6. Disclaimers</h2>
            <p>The Service is provided "as is" and "as available" without warranties of any kind. We do not warrant that the Service will be uninterrupted, error-free, or free of viruses.</
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>7. Limitation of Liability</h2>
            <p>To the maximum extent permitted by law, Sameface AI Studio shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits, data, or business opportunities.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>7. Indemnification</h2>
            <p>You agree to indemnify and hold harmless Sameface AI Studio from any claims arising from your use of the Service or violation of these Terms.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>8. Governing Law</h2>
            <p>These Terms shall be governed by the laws of the State of Delaware, USA, without regard to conflict of law principles.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>9. Changes to Terms</h2>
            <p>We may modify these Terms at any time. Material changes will be communicated via email or through the Service. Continued use constitutes acceptance of the revised Terms.</
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>10. Contact Us</h2>
            <p>Questions about these Terms? Contact us at <a href="mailto:legal@sameface.ai" className={styles.link}>legal@sameface.ai</a>.</p>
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