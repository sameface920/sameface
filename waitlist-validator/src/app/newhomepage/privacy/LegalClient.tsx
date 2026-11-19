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

export default function LegalClient({ title, description, contentKey, children }: LegalClientProps) {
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
          {/* Content will be passed as children */}
          {typeof window !== "undefined" ? (
            // Client-side rendering for dynamic content
            <div dangerouslySetInnerHTML={{ __html: getContent() }} />
          ) : (
            <div>Loading...</div>
          )}
        </div>

        <div className={styles.footer}>
          <p className={styles.updatedNote}>
            Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>
    </section>
  );
}

function getContent(): string {
  // This would fetch from a CMS or content store
  // For now, return placeholder
  return `
    <section class="${styles.section}">
      <h2 class="${styles.sectionTitle}">Content coming soon</h2>
      <p className="${styles.contentText}">This legal document is being finalized.</p>
    </section>
  `;
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
  };
}