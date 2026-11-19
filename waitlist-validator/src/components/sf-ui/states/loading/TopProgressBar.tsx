import React from "react";
import styles from "./LoadingStates.module.css";

export interface TopProgressBarProps {
  active?: boolean;
  className?: string;
}

export function TopProgressBar({ active = true, className = "" }: TopProgressBarProps) {
  if (!active) return null;

  return (
    <div
      role="progressbar"
      aria-hidden="true"
      className={`${styles.topProgressBar} ${className}`.trim()}
    >
      <div className={styles.topProgressBarIndicator} />
    </div>
  );
}
