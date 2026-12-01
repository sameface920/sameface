import React from "react";
import { Skeleton, SkeletonCircle, SkeletonGroup } from "../../skeleton/Skeleton";
import styles from "./LoadingStates.module.css";

export interface SkeletonListProps {
  count?: number;
  hasAvatar?: boolean;
  hasAction?: boolean;
  loadingLabel?: string;
  className?: string;
}

export function SkeletonList({
  count = 5,
  hasAvatar = true,
  hasAction = true,
  loadingLabel = "Loading list items...",
  className = "",
}: SkeletonListProps) {
  return (
    <SkeletonGroup
      loadingLabel={loadingLabel}
      className={`${styles.listContainer} ${className}`.trim()}
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={styles.listRow} aria-hidden="true">
          {hasAvatar && <SkeletonCircle size={44} />}
          <div className={styles.listRowMain}>
            <Skeleton width="40%" height={16} />
            <Skeleton width="70%" height={12} />
          </div>
          {hasAction && <Skeleton width={72} height={32} borderRadius="var(--sf-radius-md, 8px)" />}
        </div>
      ))}
    </SkeletonGroup>
  );
}
