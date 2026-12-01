"use client";

import React, { useState, useEffect } from "react";
import { Button } from "../../button/Button";
import styles from "./LoadingStates.module.css";

export interface JobStep {
  id: string;
  label: string;
  status: "completed" | "active" | "pending";
}

export interface JobProgressProps {
  title: string;
  percent: number;
  steps: JobStep[];
  etaSeconds?: number;
  queuePosition?: number;
  lastUpdated: Date | number | string;
  stallThresholdSeconds?: number;
  onCancel?: () => void;
  className?: string;
}

export function JobProgress({
  title,
  percent,
  steps,
  etaSeconds,
  queuePosition,
  lastUpdated,
  stallThresholdSeconds = 45,
  onCancel,
  className = "",
}: JobProgressProps) {
  const [secondsSinceUpdate, setSecondsSinceUpdate] = useState<number>(0);

  useEffect(() => {
    const updatedTime = new Date(lastUpdated).getTime();
    const updateElapsed = () => {
      const diff = Math.max(0, Math.floor((Date.now() - updatedTime) / 1000));
      setSecondsSinceUpdate(diff);
    };

    updateElapsed();
    const interval = setInterval(updateElapsed, 1000);
    return () => clearInterval(interval);
  }, [lastUpdated]);

  const isStalled = secondsSinceUpdate > stallThresholdSeconds;

  const formatEta = (seconds?: number) => {
    if (seconds === undefined || seconds <= 0) return null;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `~${secs}s remaining`;
    return `~${mins}m ${secs}s remaining`;
  };

  return (
    <section
      role="status"
      aria-live="polite"
      className={`${styles.jobCard} ${className}`.trim()}
    >
      <header className={styles.jobHeader}>
        <h2 className={styles.jobTitle}>{title}</h2>
        <div className={styles.jobMeta}>
          {queuePosition !== undefined && queuePosition > 0 && (
            <span>Queue: #{queuePosition}</span>
          )}
          {formatEta(etaSeconds) && <span>{formatEta(etaSeconds)}</span>}
          <span>{Math.round(percent)}%</span>
        </div>
      </header>

      {/* Visual Progress Bar */}
      <div
        className={styles.progressBarContainer}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${title} progress: ${Math.round(percent)}%`}
      >
        <div className={styles.progressBarFill} style={{ width: `${percent}%` }} />
      </div>

      {/* Step List */}
      <ol className={styles.jobSteps} aria-label="Job progress steps">
        {steps.map((step, idx) => {
          let stepClass = styles.stepPending;
          let icon = "○";
          if (step.status === "completed") {
            stepClass = styles.stepCompleted;
            icon = "✓";
          } else if (step.status === "active") {
            stepClass = styles.stepActive;
            icon = "●";
          }

          return (
            <li key={step.id || idx} className={`${styles.jobStep} ${stepClass}`.trim()}>
              <span aria-hidden="true">{icon}</span>
              <span>{step.label}</span>
            </li>
          );
        })}
      </ol>

      {/* Stalled Alert */}
      {isStalled && (
        <div className={styles.stalledAlert} role="alert">
          <span aria-hidden="true">⚠️</span>
          <span>
            Processing is taking longer than expected. Our queue is actively managing your render.
          </span>
        </div>
      )}

      {/* Footer Info & Cancel Action */}
      <footer className={styles.jobFooter}>
        <span>
          Last heartbeat: {secondsSinceUpdate === 0 ? "just now" : `${secondsSinceUpdate}s ago`}
        </span>
        {onCancel && (
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Cancel Job
          </Button>
        )}
      </footer>
    </section>
  );
}
