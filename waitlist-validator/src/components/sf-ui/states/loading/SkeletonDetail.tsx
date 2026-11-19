import React from "react";
import { Skeleton, SkeletonBlock, SkeletonText, SkeletonGroup } from "../../skeleton/Skeleton";
import styles from "./LoadingStates.module.css";

export interface SkeletonDetailProps {
  loadingLabel?: string;
  className?: string;
}

export function SkeletonDetail({
  loadingLabel = "Loading details...",
  className = "",
}: SkeletonDetailProps) {
  return (
    <SkeletonGroup
      loadingLabel={loadingLabel}
      className={`${styles.detailGrid} ${className}`.trim()}
    >
      <div className={styles.detailCanvas} aria-hidden="true">
        <SkeletonBlock aspectRatio="16 / 9" style={{ borderRadius: "var(--sf-radius-lg, 12px)" }} />
        <Skeleton width="45%" height={24} />
        <SkeletonText lines={3} />
      </div>

      <aside className={styles.detailInspector} aria-hidden="true">
        <Skeleton width="60%" height={20} />
        <div style={{ display: "flex", flexDirection: "column", gap: "12px", width: "100%" }}>
          <Skeleton height={38} borderRadius="var(--sf-radius-md, 8px)" />
          <Skeleton height={38} borderRadius="var(--sf-radius-md, 8px)" />
          <Skeleton height={38} borderRadius="var(--sf-radius-md, 8px)" />
        </div>
        <SkeletonText lines={2} />
      </aside>
    </SkeletonGroup>
  );
}
