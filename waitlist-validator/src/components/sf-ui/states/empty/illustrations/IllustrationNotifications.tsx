import React from "react";

export function IllustrationNotifications({ className = "", size = 120 }: { className?: string; size?: number }) {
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
      {/* Bell shape */}
      <path
        d="M60 30C52.268 30 46 36.268 46 44V56L40 68H80L74 56V44C74 36.268 67.732 30 60 30Z"
        fill="var(--sf-color-bg-card, #ffffff)"
        stroke="var(--sf-color-border-default, #94a3b8)"
        strokeWidth="2.5"
      />
      {/* Bell clapper */}
      <circle cx="60" cy="74" r="5" fill="var(--sf-color-brand-primary, #6366f1)" />
      {/* Top hanger */}
      <path d="M57 30C57 28.3431 58.3431 27 60 27C61.6569 27 63 28.3431 63 30" stroke="var(--sf-color-border-default, #94a3b8)" strokeWidth="2.5" />
      {/* Soft waves */}
      <path d="M34 46C31 50 31 58 34 62" stroke="var(--sf-color-text-subtle, #94a3b8)" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <path d="M86 46C89 50 89 58 86 62" stroke="var(--sf-color-text-subtle, #94a3b8)" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
