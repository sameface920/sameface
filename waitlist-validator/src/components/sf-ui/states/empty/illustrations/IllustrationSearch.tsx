import React from "react";

export function IllustrationSearch({ className = "", size = 120 }: { className?: string; size?: number }) {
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
      {/* Magnifying Glass Lens */}
      <circle
        cx="54"
        cy="54"
        r="22"
        fill="var(--sf-color-bg-card, #ffffff)"
        stroke="var(--sf-color-brand-primary, #6366f1)"
        strokeWidth="3.5"
      />
      {/* Question mark or dots inside */}
      <circle cx="54" cy="54" r="5" fill="var(--sf-color-text-subtle, #94a3b8)" opacity="0.5" />
      {/* Handle */}
      <path
        d="M70 70L86 86"
        stroke="var(--sf-color-brand-secondary, #a855f7)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
