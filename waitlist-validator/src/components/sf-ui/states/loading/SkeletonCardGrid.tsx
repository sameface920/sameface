import React from "react";
import { Skeleton, SkeletonText, SkeletonBlock, SkeletonGroup } from "../../skeleton/Skeleton";
import styles from "./LoadingStates.module.css";

export interface SkeletonCardGridProps {
  count?: number;
  aspectRatio?: string;
  loadingLabel?: string;
  className?: string;
}

export function SkeletonCardGrid({
  count = 6,
  aspectRatio = "16 / 9",
  loadingLabel = "Loading card grid...",
  className = "",
}: SkeletonCardGridProps) {
  return (
    <SkeletonGroup
      loadingLabel={loadingLabel}
      className={`${styles.cardGrid} ${className}`.trim()}
    >
      {Array.from({ length: count }).map((_, i) => (
        <article key={i} className={styles.gridCard} aria-hidden="true">
          <SkeletonBlock aspectRatio={aspectRatio} className={styles.cardMedia} />
          <div className={styles.cardMeta}>
            <Skeleton width="65%" height={20} />
            <SkeletonText lines={2} />
          </div>
        </article>
      ))}
    </SkeletonGroup>
  );
}
