"use client";

import React, { useState, useRef, useEffect, KeyboardEvent } from "react";
import { useSfTheme } from "./SfThemeContext";
import type { SfThemeMode } from "../../../tokens/types";

interface ThemeOption {
  value: SfThemeMode;
  label: string;
  ariaLabel: string;
  icon: (active: boolean) => React.ReactNode;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    value: "light",
    label: "Light",
    ariaLabel: "Switch to light theme",
    icon: (active) => (
      <svg
        className={`w-4 h-4 ${active ? "text-white" : "text-sf-text-muted"}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
        />
      </svg>
    ),
  },
  {
    value: "dark",
    label: "Dark",
    ariaLabel: "Switch to dark theme",
    icon: (active) => (
      <svg
        className={`w-4 h-4 ${active ? "text-white" : "text-sf-text-muted"}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
        />
      </svg>
    ),
  },
  {
    value: "system",
    label: "System",
    ariaLabel: "Follow system theme preference",
    icon: (active) => (
      <svg
        className={`w-4 h-4 ${active ? "text-white" : "text-sf-text-muted"}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
  },
];

export default function SfThemeToggle({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useSfTheme();
  const [announcement, setAnnouncement] = useState("");
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleSelect = (mode: SfThemeMode) => {
    setTheme(mode);
    const text =
      mode === "light"
        ? "Theme changed to Light mode"
        : mode === "dark"
        ? "Theme changed to Dark mode"
        : "Theme set to follow System preferences";
    setAnnouncement(text);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      nextIndex = (index + 1) % THEME_OPTIONS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      nextIndex = (index - 1 + THEME_OPTIONS.length) % THEME_OPTIONS.length;
    } else if (e.key === "Home") {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === "End") {
      e.preventDefault();
      nextIndex = THEME_OPTIONS.length - 1;
    }

    if (nextIndex !== index) {
      buttonRefs.current[nextIndex]?.focus();
      handleSelect(THEME_OPTIONS[nextIndex].value);
    }
  };

  return (
    <div className={`inline-flex items-center ${className}`}>
      {/* Screen Reader Live Region for polite change announcements */}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>

      <div
        role="radiogroup"
        aria-label="Theme preference"
        className="inline-flex p-1 rounded-sf-pill border border-sf-border bg-sf-surface shadow-sf-sm transition-colors"
      >
        {THEME_OPTIONS.map((option, index) => {
          const isSelected = theme === option.value;
          return (
            <button
              key={option.value}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={option.ariaLabel}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => handleSelect(option.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sf-pill text-xs font-medium cursor-pointer select-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sf-focus-ring ${
                isSelected
                  ? "bg-sf-brand text-sf-text-on-brand shadow-sf-sm font-semibold"
                  : "text-sf-text-muted hover:text-sf-text hover:bg-sf-bg-subtle"
              }`}
            >
              {option.icon(isSelected)}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
