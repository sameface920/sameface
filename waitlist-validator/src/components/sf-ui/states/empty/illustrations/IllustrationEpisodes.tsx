import React from "react";

export function IllustrationEpisodes({ className = "", size = 120 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="60" cy="60" r="50" fill="var(--sf-color-bg-subtle, #f1f5f9)" opacity="0.5" />
      {/* Clapperboard body */}
      <rect
        x="32"
        y="46"
        width="56"
        height="44"
        rx="6"
        fill="var(--sf-color-bg-card, #ffffff)"
        stroke="var(--sf-color-border-default, #94a3b8)"
        strokeWidth="2.5"
      />
      {/* Clapper top */}
      <rect
        x="32"
        y="32"
        width="56"
        height="14"
        rx="3"
        fill="var(--sf-color-brand-primary, #6366f1)"
        stroke="var(--sf-color-border-default, #94a3b8)"
        strokeWidth="2"
      />
      {/* Play triangle */}
      <polygon points="56,58 56,76 72,67" fill="var(--sf-color-brand-accent, #ec4899)" />
    </svg>
  );
}
