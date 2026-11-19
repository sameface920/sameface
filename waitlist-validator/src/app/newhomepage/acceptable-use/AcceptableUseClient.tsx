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

export default function AcceptableUseClient({ title, description, contentKey, children }: LegalClientProps) {
  const config = getLaunchConfig();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Acceptable Use Policy</h1>
          <p className={styles.description}>Last updated: January 15, 2025</p>
        </header>

        <div className={styles.content}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>1. Purpose</h2>
            <p>This Acceptable Use Policy defines the permitted and prohibited uses of Sameface AI Studio ("Service"). By using the Service, you agree to comply with this policy.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>2. Prohibited Uses</h2>
            <p>You agree not to use the Service for:</p>
            <ul className={styles.list}>
              <li>Generating or facilitating illegal activities, including copyright infringement, fraud, or identity theft.</li>
              <li>Creating harmful content: hate speech, harassment, violence, self-harm, sexual exploitation of minors, or terrorism.</li>
              <li>Generating deepfakes, misinformation, or deceptive content intended to mislead.</li>
              <li>Impersonating individuals or organizations without authorization.</li>
              <li>Reverse engineering, decompiling, or attempting to extract our models, weights, or proprietary technology.</li>
              <li>Training competing AI models using output from the Service.</li>
              <li>Interfering with the Service's operation, security, or other users' access.</li>
              <li>Automated scraping, crawling, or data extraction without permission.</li>
              <li>Sharing account credentials or allowing unauthorized access to your account.</li>
              <li>Using the Service to compete with Sameface AI Studio by training competing models.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>3. Content Standards</h2>
            <p>All content generated or uploaded through the Service must:</p>
            <ul className={styles.list}>
              <li>Comply with all applicable laws and regulations.</li>
              <li>Respect intellectual property rights (copyright, trademark, publicity rights).</li>
              <li>Not contain personally identifiable information without consent.</li>
              <li>Not violate privacy rights or dignity of individuals.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>4. Intellectual Property</h2>
            <ul className={styles.list}>
              <li>You retain ownership of content you create. Sameface claims no ownership over your outputs.</li>
              <li>You grant Sameface a license to host, process, and display your content solely to provide the Service.</li>
              <li>You may not use Sameface's trademarks, logos, or branding without written permission.</              </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Enforcement</h2>
            <p>We may investigate suspected violations and take action including:</p>
            <ul className={styles.list}>
              <li>Warning or temporary suspension of account.</li>
              <li>Removal of violating content.</li>
              <li>Permanent termination of account for severe or repeated violations.</li>
              <li>Reporting illegal activity to law enforcement.</li>
            </ul>
            <p>We reserve the right to suspend or terminate your access immediately for severe violations.</            </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>4. Reporting Violations</h2>
            <p>To report a violation, contact us at <a href="mailto:abuse@sameface.ai" className={styles.link}>abuse@sameface.ai</a>. Include details and evidence if possible.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Changes to This Policy</h2>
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