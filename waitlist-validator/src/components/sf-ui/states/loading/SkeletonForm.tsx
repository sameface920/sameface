import React from "react";
import { Skeleton, SkeletonGroup } from "../../skeleton/Skeleton";
import styles from "./LoadingStates.module.css";

export interface SkeletonFormProps {
  fields?: number;
  loadingLabel?: string;
  className?: string;
}

export function SkeletonForm({
  fields = 4,
  loadingLabel = "Loading form fields...",
  className = "",
}: SkeletonFormProps) {
  return (
    <SkeletonGroup
      loadingLabel={loadingLabel}
      className={`${styles.formRoot} ${className}`.trim()}
    >
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className={styles.formField} aria-hidden="true">
          <Skeleton width="30%" height={14} />
          <Skeleton height={42} borderRadius="var(--sf-radius-md, 8px)" />
        </div>
      ))}

      <div className={styles.formActions} aria-hidden="true">
        <Skeleton width={84} height={38} borderRadius="var(--sf-radius-md, 8px)" />
        <Skeleton width={110} height={38} borderRadius="var(--sf-radius-md, 8px)" />
      </div>
    </SkeletonGroup>
  );
}
