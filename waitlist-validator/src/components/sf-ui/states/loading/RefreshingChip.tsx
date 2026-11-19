import React from "react";
import { Spinner } from "../../utils/Spinner";
import styles from "./LoadingStates.module.css";

export interface RefreshingChipProps {
  label?: string;
  className?: string;
}

export function RefreshingChip({
  label = "Updating...",
  className = "",
}: RefreshingChipProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`${styles.refreshingChip} ${className}`.trim()}
    >
      <Spinner size={12} color="var(--sf-color-brand-primary, #6366f1)" />
      <span>{label}</span>
    </div>
  );
}
