import React from "react";
import { Skeleton, SkeletonText, SkeletonBlock, SkeletonGroup } from "../../skeleton/Skeleton";
import styles from "./LoadingStates.module.css";

export interface SkeletonPageProps {
  loadingLabel?: string;
  hasBreadcrumbs?: boolean;
  hasActions?: boolean;
  children?: React.ReactNode;
  className?: string;
}

export function SkeletonPage({
  loadingLabel = "Loading page content...",
  hasBreadcrumbs = true,
  hasActions = true,
  children,
  className = "",
}: SkeletonPageProps) {
  return (
    <SkeletonGroup loadingLabel={loadingLabel} className={`${styles.pageRoot} ${className}`.trim()}>
      <header className={styles.pageHeader}>
        {hasBreadcrumbs && (
          <div className={styles.breadcrumbBar} aria-hidden="true">
            <Skeleton width={64} height={14} />
            <span style={{ color: "var(--sf-color-text-subtle)", opacity: 0.5 }}>/</span>
            <Skeleton width={96} height={14} />
          </div>
        )}
        <div className={styles.titleRow} aria-hidden="true">
          <Skeleton width="40%" height={32} />
          {hasActions && <Skeleton width={120} height={38} borderRadius="var(--sf-radius-md, 8px)" />}
        </div>
      </header>

      {children || (
        <div className={styles.cardGrid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className={styles.gridCard} aria-hidden="true">
              <SkeletonBlock aspectRatio="16 / 9" />
              <Skeleton width="70%" height={20} />
              <SkeletonText lines={2} />
            </div>
          ))}
        </div>
      )}
    </SkeletonGroup>
  );
}
