import React from "react";

export function IllustrationBilling({ className = "", size = 120 }: { className?: string; size?: number }) {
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
      {/* Receipt Paper */}
      <path
        d="M38 30C38 27.7909 39.7909 26 42 26H78C80.2091 26 82 27.7909 82 30V94L75 90L67 94L60 90L53 94L45 90L38 94V30Z"
        fill="var(--sf-color-bg-card, #ffffff)"
        stroke="var(--sf-color-border-default, #94a3b8)"
        strokeWidth="2.5"
      />
      {/* Receipt lines */}
      <line x1="48" y1="42" x2="72" y2="42" stroke="var(--sf-color-text-subtle, #94a3b8)" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="48" y1="52" x2="68" y2="52" stroke="var(--sf-color-text-subtle, #94a3b8)" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="48" y1="62" x2="64" y2="62" stroke="var(--sf-color-text-subtle, #94a3b8)" strokeWidth="2.5" strokeLinecap="round" />
      {/* Check badge */}
      <circle cx="68" cy="74" r="8" fill="var(--sf-color-success, #22c55e)" />
      <path d="M65 74L67 76L71 72" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
