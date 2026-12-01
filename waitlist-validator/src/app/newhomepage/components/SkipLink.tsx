"use client";

import React from "react";
import styles from "./SkipLink.module.css";

/**
 * Skip to main content link
 * First focusable element on the page for accessibility
 */
export function SkipLink() {
  return (
    <a href="#main" className={styles.skipLink}>
      Skip to main content
    </a>
  );
}