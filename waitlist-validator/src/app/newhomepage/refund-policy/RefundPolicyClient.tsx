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

export default function RefundPolicyClient({ title, description, contentKey, children }: LegalClientProps) {
  const config = getLaunchConfig();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Refund Policy</h1>
          <p className={styles.description}>Last updated: January 15, 2025</p>
        </header>

        <div className={styles.content}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>1. Overview</h2>
            <p>Sameface AI Studio offers a satisfaction guarantee. If you are not satisfied with your subscription, you may be eligible for a refund under the terms outlined below.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>2. Eligibility</h2>
            <ul className={styles.list}>
              <li>Refunds are available for monthly subscriptions within <strong>14 days</strong> of the initial purchase or renewal.</li>
              <li>Refunds are available for annual subscriptions within <strong>30 days</strong> of the initial purchase or renewal.</li>
              <li>You must not have exceeded <strong>10% of your monthly credit allocation</strong> during the billing period.</li>
              <li>You must not have downloaded or exported any 4K assets or used auto-publishing features.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>3. Non-Refundable Items</h2>
            <ul className={styles.list}>
              <li>Free tier usage and free trial credits.</li>
              <li>One-time purchases (character slots, style packs, asset packs).</li>
              <li>Credits that have been consumed for rendering or API calls.</li>
              <li>Custom enterprise contracts (governed by separate enterprise agreements).</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>4. Refund Process</h2>
            <ol className={styles.orderedList}>
              <li>Contact support at <a href="mailto:billing@sameface.ai" className={styles.link}>billing@sameface.ai</a> within the eligible period.</            <li>Provide your account email, subscription ID, and reason for refund.</li>
              <li>Our billing team will review within 5 business days.</li>
              <li>Approved refunds are processed to the original payment method within 5-10 business days.</li>
            </ol>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Subscription Cancellation vs Refund</h2>
            <p>Cancelling your subscription prevents future charges but does not automatically trigger a refund for the current billing period. You must request a refund separately if eligible.</            </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Disputed Charges</h2>
            <p>If you believe a charge was made in error, contact us at <a href="mailto:billing@sameface.ai" className={styles.link}>billing@sameface.ai</a> within 30 days. We will investigate and resolve within 10 business days.</
          </section>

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