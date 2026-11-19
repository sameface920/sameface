"use client";

import React from "react";
import styles from "./DevModeBanner.module.css";

/**
 * Dev-only mode banner
 * Only renders in non-production environments
 * Shows the current launch mode for debugging
 */
export function DevModeBanner() {
  if (process.env.NODE_ENV === "production") return null;

  const config = getLaunchConfig();
  const mode = config.mode;

  return (
    <div className={styles.banner} role="status" aria-live="polite">
      <span className={styles.label}>Mode:</span>
      <span className={`${styles.value} ${mode}`}>{mode.toUpperCase()}</span>
      <span className={styles.detail}>
        {config.mode === "live" ? "Live mode active" : "Waitlist mode active"}
      </span>
    </div>
  );
}

function getLaunchConfig() {
  return {
    mode: process.env.NEXT_PUBLIC_LAUNCH_MODE === "live" ? "live" : "waitlist",
  };
}