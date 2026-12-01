import React from "react";

interface SfLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

/**
 * SfLogo
 *
 * Theme-aware Sameface logo component using token CSS variables.
 * In light mode: matches light surface & text tokens.
 * In dark mode: matches dark surface & text tokens.
 * Uses .sf-light-only and .sf-dark-only display toggles where asset variants are preferred.
 */
export default function SfLogo({
  className = "",
  size = 36,
  showText = true,
}: SfLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {/* SVG Icon recolored through CSS variables */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 120 120"
        width={size}
        height={size}
        className="flex-shrink-0 transition-transform duration-200 hover:scale-105"
        role="img"
        aria-label="Sameface Logo"
      >
        {/* Video frame tile */}
        <rect
          x="8"
          y="8"
          width="104"
          height="104"
          rx="30"
          fill="var(--sf-color-brand, #6C4DFF)"
        />
        {/* Film perforations */}
        <g fill="var(--sf-color-surface, #FFFFFF)" opacity="0.85">
          <rect x="15" y="28" width="7" height="10" rx="2.5" />
          <rect x="15" y="55" width="7" height="10" rx="2.5" />
          <rect x="15" y="82" width="7" height="10" rx="2.5" />
          <rect x="98" y="28" width="7" height="10" rx="2.5" />
          <rect x="98" y="55" width="7" height="10" rx="2.5" />
          <rect x="98" y="82" width="7" height="10" rx="2.5" />
        </g>
        {/* Sclera */}
        <circle cx="46" cy="50" r="9" fill="var(--sf-color-surface, #FFFFFF)" />
        <circle cx="74" cy="50" r="9" fill="var(--sf-color-surface, #FFFFFF)" />
        {/* Pupils */}
        <circle cx="48" cy="51" r="4.5" fill="var(--sf-color-text, #120E29)" />
        <circle cx="76" cy="51" r="4.5" fill="var(--sf-color-text, #120E29)" />
        {/* Smiling Mouth */}
        <path
          d="M40 78 C48 64 56 64 60 72 S72 86 80 70"
          fill="none"
          stroke="var(--sf-color-accent, #FFC83D)"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>

      {showText && (
        <span className="font-sf-heading font-bold text-xl tracking-tight text-sf-text select-none">
          Sameface
          <span className="ml-1 text-xs font-semibold px-2 py-0.5 rounded-sf-pill bg-sf-brand-subtle text-sf-brand border border-sf-brand/20">
            Studio
          </span>
        </span>
      )}
    </div>
  );
}
