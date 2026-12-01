import React, { forwardRef, HTMLAttributes, ReactNode } from "react";
import { VisuallyHidden } from "../utils/VisuallyHidden";
import styles from "./Skeleton.module.css";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  borderRadius?: string;
  className?: string;
}

export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { width, height, borderRadius, style, className = "", ...props },
  ref
) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        width,
        height,
        borderRadius,
        ...style,
      }}
      className={`${styles.skeleton} ${className}`.trim()}
      {...props}
    />
  );
});

Skeleton.displayName = "Skeleton";

// ── SkeletonCircle ──
export interface SkeletonCircleProps extends Omit<SkeletonProps, "width" | "height"> {
  size?: number | string;
}

export const SkeletonCircle = forwardRef<HTMLDivElement, SkeletonCircleProps>(
  function SkeletonCircle({ size = 40, style, className = "", ...props }, ref) {
    return (
      <Skeleton
        ref={ref}
        width={size}
        height={size}
        style={style}
        className={`${styles.circle} ${className}`.trim()}
        {...props}
      />
    );
  }
);

SkeletonCircle.displayName = "SkeletonCircle";

// ── SkeletonText ──
export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  lines?: number;
  lastLineShorter?: boolean;
  className?: string;
}

export const SkeletonText = forwardRef<HTMLDivElement, SkeletonTextProps>(function SkeletonText(
  { lines = 3, lastLineShorter = true, className = "", ...props },
  ref
) {
  return (
    <div ref={ref} aria-hidden="true" className={`${styles.textGroup} ${className}`.trim()} {...props}>
      {Array.from({ length: lines }).map((_, i) => {
        const isLast = i === lines - 1;
        return (
          <Skeleton
            key={i}
            className={`${styles.textLine} ${isLast && lastLineShorter && lines > 1 ? styles.lastLineShort : ""}`.trim()}
          />
        );
      })}
    </div>
  );
});

SkeletonText.displayName = "SkeletonText";

// ── SkeletonBlock (Explicit Dimensions / Aspect Ratio Required) ──
type SkeletonBlockDimensions =
  | { width: string | number; height: string | number; aspectRatio?: never }
  | { aspectRatio: string | number; width?: string | number; height?: string | number };

export type SkeletonBlockProps = HTMLAttributes<HTMLDivElement> &
  SkeletonBlockDimensions & {
    className?: string;
  };

export const SkeletonBlock = forwardRef<HTMLDivElement, SkeletonBlockProps>(function SkeletonBlock(
  { width = "100%", height, aspectRatio, style, className = "", ...props },
  ref
) {
  return (
    <Skeleton
      ref={ref}
      width={width}
      height={height}
      style={{
        aspectRatio,
        ...style,
      }}
      className={className}
      {...props}
    />
  );
});

SkeletonBlock.displayName = "SkeletonBlock";

// ── SkeletonGroup ──
export interface SkeletonGroupProps extends HTMLAttributes<HTMLDivElement> {
  loadingLabel?: string;
  children: ReactNode;
}

export const SkeletonGroup = forwardRef<HTMLDivElement, SkeletonGroupProps>(function SkeletonGroup(
  { loadingLabel = "Loading content...", children, className = "", ...props },
  ref
) {
  return (
    <div
      ref={ref}
      aria-busy="true"
      role="status"
      className={className}
      {...props}
    >
      <VisuallyHidden>{loadingLabel}</VisuallyHidden>
      {children}
    </div>
  );
});

SkeletonGroup.displayName = "SkeletonGroup";

// ── Compositions ──
export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`${styles.card} ${className}`.trim()} aria-hidden="true">
      <SkeletonBlock aspectRatio="16 / 9" />
      <Skeleton width="60%" height={20} />
      <SkeletonText lines={2} />
    </div>
  );
}

export function SkeletonListRow({ className = "" }: { className?: string }) {
  return (
    <div className={`${styles.listRow} ${className}`.trim()} aria-hidden="true">
      <SkeletonCircle size={40} />
      <div style={{ flex: 1 }}>
        <Skeleton width="45%" height={16} style={{ marginBottom: "6px" }} />
        <Skeleton width="75%" height={12} />
      </div>
      <Skeleton width={60} height={32} />
    </div>
  );
}

export function SkeletonTableRow({ className = "" }: { className?: string }) {
  return (
    <div className={`${styles.tableRow} ${className}`.trim()} aria-hidden="true">
      <Skeleton height={16} width="80%" />
      <Skeleton height={16} width="60%" />
      <Skeleton height={16} width="50%" />
      <Skeleton height={16} width="40%" />
    </div>
  );
}
