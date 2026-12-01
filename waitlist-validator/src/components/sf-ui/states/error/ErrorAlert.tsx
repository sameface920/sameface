import React, { ReactNode } from "react";
import { Button } from "../../button/Button";
import styles from "./ErrorState.module.css";

export interface ErrorAlertProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorAlert({
  title = "Error",
  message,
  onRetry,
  retryLabel = "Retry",
  action,
  className = "",
}: ErrorAlertProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`${styles.alertRoot} ${className}`.trim()}
    >
      <div className={styles.alertIcon} aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <div className={styles.alertContent}>
        {title && <h3 className={styles.alertTitle}>{title}</h3>}
        <p className={styles.alertText}>{message}</p>
      </div>

      {(action || onRetry) && (
        <div className={styles.alertAction}>
          {action || (
            <Button variant="outline" size="sm" onClick={onRetry}>
              {retryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
