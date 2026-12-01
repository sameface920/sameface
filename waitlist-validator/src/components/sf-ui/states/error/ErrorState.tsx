"use client";

import React, { useState, ReactNode } from "react";
import { Button } from "../../button/Button";
import type { ErrorViewState } from "../types";
import { ERROR_MESSAGES } from "../messages";
import { getErrorReferenceCode } from "../mapApiError";
import styles from "./ErrorState.module.css";

export interface ActionDescriptor {
  label: string;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
}

export interface ErrorStateProps {
  state?: ErrorViewState;
  title?: string;
  description?: string;
  error?: unknown;
  referenceCode?: string;
  onRetry?: () => void;
  primaryAction?: ReactNode | ActionDescriptor;
  secondaryAction?: ReactNode | ActionDescriptor;
  compact?: boolean;
  className?: string;
}

function getDefaultErrorIcon(state?: ErrorViewState, compact?: boolean) {
  const size = compact ? 22 : 28;

  switch (state) {
    case "offline":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="1" y1="1" x2="23" y2="23" />
          <path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
          <path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
          <path d="M10.71 5.05A16 16 0 0 1 22.58 9" />
          <path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
          <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
          <line x1="12" y1="20" x2="12.01" y2="20" />
        </svg>
      );
    case "forbidden":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );
    case "rate-limited":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "insufficient-credits":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
          <path d="M12 18V6" />
        </svg>
      );
    case "provider-unavailable":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="2" width="20" height="8" rx="2" ry="2" />
          <rect x="2" y="14" width="20" height="8" rx="2" ry="2" />
          <line x1="6" y1="6" x2="6.01" y2="6" />
          <line x1="6" y1="18" x2="6.01" y2="18" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      );
  }
}

export function ErrorState({
  state = "error-initial",
  title,
  description,
  error,
  referenceCode,
  onRetry,
  primaryAction,
  secondaryAction,
  compact = false,
  className = "",
}: ErrorStateProps) {
  const [copied, setCopied] = useState(false);

  const fallbackMeta = ERROR_MESSAGES[state] || ERROR_MESSAGES["error-initial"];
  const resolvedTitle = title || fallbackMeta.title;
  const resolvedDescription = description || fallbackMeta.description;
  const resolvedRefCode = referenceCode || (error ? getErrorReferenceCode(error) : null);

  const handleCopyRef = async () => {
    if (!resolvedRefCode) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(resolvedRefCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Ignore clipboard write failure
    }
  };

  const renderAction = (action: ReactNode | ActionDescriptor | undefined, isPrimary: boolean, defaultLabel?: string) => {
    if (!action && !defaultLabel && !(isPrimary && onRetry)) return null;
    if (React.isValidElement(action)) return action;

    const desc = action as ActionDescriptor | undefined;
    const label = desc?.label || defaultLabel || (isPrimary && onRetry ? "Retry" : undefined);
    const clickHandler = desc?.onClick || (isPrimary ? onRetry : undefined);

    if (!label) return null;

    return (
      <Button
        variant={isPrimary ? "primary" : "outline"}
        size={compact ? "sm" : "md"}
        onClick={clickHandler}
      >
        {desc?.icon && <span style={{ marginInlineEnd: 6 }}>{desc.icon}</span>}
        {label}
      </Button>
    );
  };

  return (
    <section
      role="alert"
      aria-live="assertive"
      className={`${styles.errorRoot} ${compact ? styles.compact : ""} ${className}`.trim()}
    >
      <div className={styles.iconSlot} aria-hidden="true">
        {getDefaultErrorIcon(state, compact)}
      </div>

      <h2 className={styles.title}>{resolvedTitle}</h2>

      {resolvedDescription && (
        <p className={styles.description}>{resolvedDescription}</p>
      )}

      {resolvedRefCode && (
        <button
          type="button"
          onClick={handleCopyRef}
          className={styles.referenceBadge}
          title="Click to copy error reference code"
          aria-label={`Error code: ${resolvedRefCode}. Click to copy.`}
        >
          <span>Ref: {resolvedRefCode}</span>
          <span aria-hidden="true" style={{ fontSize: 11, opacity: 0.7 }}>
            {copied ? "✓ Copied" : "📋 Copy"}
          </span>
        </button>
      )}

      {(primaryAction || secondaryAction || onRetry || fallbackMeta.primaryActionLabel) && (
        <div className={styles.actionsContainer}>
          {renderAction(primaryAction, true, fallbackMeta.primaryActionLabel)}
          {renderAction(secondaryAction, false)}
        </div>
      )}
    </section>
  );
}
