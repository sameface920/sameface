import React from "react";

export function IllustrationLibrary({ className = "", size = 120 }: { className?: string; size?: number }) {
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
      {/* Folder Back */}
      <path
        d="M30 40C30 36.6863 32.6863 34 36 34H50L56 42H84C87.3137 42 90 44.6863 90 48V84C90 87.3137 87.3137 90 84 90H36C32.6863 90 30 87.3137 30 84V40Z"
        fill="var(--sf-color-bg-card, #ffffff)"
        stroke="var(--sf-color-border-default, #94a3b8)"
        strokeWidth="2.5"
      />
      {/* Video media tape or document inside */}
      <rect
        x="42"
        y="52"
        width="36"
        height="26"
        rx="4"
        fill="var(--sf-color-brand-primary, #6366f1)"
        opacity="0.8"
      />
      <circle cx="52" cy="65" r="4" fill="var(--sf-color-bg-card, #ffffff)" />
      <circle cx="68" cy="65" r="4" fill="var(--sf-color-bg-card, #ffffff)" />
    </svg>
  );
}
