"use client";

import React from "react";
import { getLaunchConfig } from "@/config/launch-client";
import styles from "./LegalClient.module.css";

interface LegalClientProps {
  title: string;
  description: string;
  contentKey: string;
}

export default function PrivacyClient({ title, description, contentKey }: LegalClientProps) {
  const config = getLaunchConfig();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.description}>{description}</p>
          <p className={styles.lastUpdated}>Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
        </header>

        <div className={styles.content}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>1. Information We Collect</h2>
            <p>We collect information you provide directly to us, such as when you create an account, subscribe to our newsletter, contact us, or use our services.</p>
            <ul className={styles.list}>
              <li><strong>Account Information:</strong> Name, email address, password (hashed), company name, role.</li>
              <li><strong>Usage Data:</strong> IP address, browser type, operating system, pages visited, timestamps, and interaction data.</li>
              <li><strong>Content Data:</strong> Scripts, prompts, character designs, generated videos, and assets you create.</li>
              <li><strong>Payment Data:</strong> Processed by Stripe; we do not store full card details.</li>
              <li><strong>Communications:</strong> Emails, support tickets, and chat logs.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>2. How We Use Your Information</h2>
            <ul className={styles.list}>
              <li>Provide, maintain, and improve our services</li>
              <li>Process transactions and send related confirmations</li>
              <li>Send technical notices, updates, and security alerts</li>
              <li>Respond to your comments, questions, and support requests</li>
              <li>Monitor and analyze trends, usage, and activities</li>
              <li>Detect, prevent, and address technical issues and fraud</li>
              <li>Comply with legal obligations</li>
              <li>Personalize your experience</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>3. Information Sharing</h2>
            <p>We do not sell your personal information. We may share information in the following circumstances:</p>
            <ul className={styles.list}>
              <li><strong>Service Providers:</strong> With vendors who perform services on our behalf (hosting, analytics, payments, email).</li>
              <li><strong>Legal Compliance:</strong> When required by law, court order, or governmental request.</li>
              <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets.</li>
              <li><strong>With Consent:</strong> When you give us explicit permission.</li>
              <li><strong>Safety:</strong> To protect the rights, property, or safety of our users, employees, or the public.</li>
            </ul>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>4. Data Retention</h2>
            <p>We retain your personal information only as long as necessary for the purposes described in this policy, or as required by law. You can request deletion of your account and associated data at any time.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>5. Data Security</h2>
            <p>We implement appropriate technical and organizational measures to protect your personal information, including encryption at rest and in transit, access controls, and regular security assessments. However, no method of transmission over the Internet is 100% secure.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>6. Your Rights</h2>
            <p>Depending on your location, you may have the following rights:</p>
            <ul className={styles.list}>
              <li>Access, correct, or delete your personal data</li>
              <li>Restrict or object to processing</li>
              <li>Data portability</li>
              <li>Withdraw consent (where processing is based on consent)</li>
              <li>Lodge a complaint with a supervisory authority</li>
            </ul>
            <p>To exercise these rights, contact us at <a href="mailto:privacy@sameface.ai" className={styles.link}>privacy@sameface.ai</a>.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>6. Children's Privacy</h2>
            <p>Our services are not directed to children under 13 (or 16 in some jurisdictions). We do not knowingly collect personal information from children. If you believe we have collected data from a child, please contact us.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>7. International Transfers</h2>
            <p>Your information may be transferred to and processed in countries other than your own, including the United States. We ensure appropriate safeguards are in place, such as Standard Contractual Clauses.</p>
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>8. Changes to This Policy</h2>
            <p>We may update this policy from time to time. We will notify you of material changes by email or through our service. Your continued use constitutes acceptance of the updated policy.</          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>9. Contact Us</h2>
            <p>Questions about this policy? Contact us at:</p>
            <ul className={styles.list}>
              <li>Email: <a href="mailto:privacy@sameface.ai" className={styles.link}>privacy@sameface.ai</a></li>
              <li>Address: Sameface AI Studio, [Company Address]</li>
            </ul>
          </section>

          <div className={styles.footer}>
            <p className={styles.updatedNote}>Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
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