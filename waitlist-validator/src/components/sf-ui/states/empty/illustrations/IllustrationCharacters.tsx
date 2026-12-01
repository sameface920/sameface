import React from "react";

export function IllustrationCharacters({ className = "", size = 120 }: { className?: string; size?: number }) {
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
      {/* Background glow circle */}
      <circle cx="60" cy="60" r="50" fill="var(--sf-color-bg-subtle, #f1f5f9)" opacity="0.5" />
      {/* Mascot Easel */}
      <path
        d="M36 100L48 40H72L84 100"
        stroke="var(--sf-color-border-subtle, #cbd5e1)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line x1="42" y1="84" x2="78" y2="84" stroke="var(--sf-color-border-subtle, #cbd5e1)" strokeWidth="3" />
      {/* Canvas */}
      <rect
        x="34"
        y="28"
        width="52"
        height="44"
        rx="6"
        fill="var(--sf-color-bg-card, #ffffff)"
        stroke="var(--sf-color-border-default, #94a3b8)"
        strokeWidth="2.5"
      />
      {/* Character face silhouette */}
      <circle cx="60" cy="46" r="12" fill="var(--sf-color-brand-primary, #6366f1)" opacity="0.85" />
      {/* Sparkle icon */}
      <path
        d="M74 34L76 28L78 34L84 36L78 38L76 44L74 38L68 36L74 34Z"
        fill="var(--sf-color-brand-accent, #ec4899)"
      />
    </svg>
  );
}
