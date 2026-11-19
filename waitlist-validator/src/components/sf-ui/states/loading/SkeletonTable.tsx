import React from "react";
import { Skeleton, SkeletonGroup } from "../../skeleton/Skeleton";
import styles from "./LoadingStates.module.css";

export interface SkeletonTableProps {
  rows?: number;
  loadingLabel?: string;
  className?: string;
}

export function SkeletonTable({
  rows = 5,
  loadingLabel = "Loading table data...",
  className = "",
}: SkeletonTableProps) {
  return (
    <SkeletonGroup
      loadingLabel={loadingLabel}
      className={`${styles.tableContainer} ${className}`.trim()}
    >
      <div className={styles.tableHeaderRow} aria-hidden="true">
        <Skeleton height={14} width="60%" />
        <Skeleton height={14} width="50%" />
        <Skeleton height={14} width="50%" />
        <Skeleton height={14} width="40%" />
      </div>

      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className={styles.tableDataRow} aria-hidden="true">
          <Skeleton height={16} width="75%" />
          <Skeleton height={16} width="45%" />
          <Skeleton height={16} width="55%" />
          <Skeleton height={16} width="35%" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
