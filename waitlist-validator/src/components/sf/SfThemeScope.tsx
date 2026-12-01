import React, { ReactNode } from "react";
import { SfThemeProvider } from "./SfThemeContext";
import { SfPortalProvider, PORTAL_ROOT_ID } from "../sf-ui/portal/SfPortalContext";
import type { SfThemeMode } from "../../../tokens/types";

interface SfThemeScopeProps {
  children: ReactNode;
  initialTheme?: SfThemeMode;
  className?: string;
}

/**
 * SfThemeScope
 *
 * Scoped theme wrapper enforcing that design tokens, light/dark themes,
 * and font variables apply ONLY within its boundaries.
 *
 * Features:
 * - data-sf-theme="light" | "dark" | "system"
 * - Class: sf-root
 * - Synchronous inline script to eliminate flash of unstyled content (FOUC)
 * - Zero impact on html, body, or :root (ensuring waitlist page remains untouched)
 * - Houses the dedicated portal container for Radix Dialog, Select, and Toast
 */
export default function SfThemeScope({
  children,
  initialTheme = "system",
  className = "",
}: SfThemeScopeProps) {
  // Synchronous theme restoration script (executes before children paint)
  // Strict CSP note: CSP is report-only; script is self-contained and touches only parent element.
  const inlineThemeScript = `(function(){
    try {
      var saved = localStorage.getItem("sf-theme");
      if (saved === "light" || saved === "dark" || saved === "system") {
        var el = document.getElementById("sf-theme-root");
        if (el) {
          el.setAttribute("data-sf-theme", saved);
        }
      }
    } catch(e) {}
  })();`;

  return (
    <SfThemeProvider initialTheme={initialTheme}>
      <SfPortalProvider>
        <div
          id="sf-theme-root"
          data-sf-theme={initialTheme}
          className={`sf-root relative min-h-screen ${className}`}
        >
          <script
            id="sf-theme-init-script"
            dangerouslySetInnerHTML={{ __html: inlineThemeScript }}
          />
          {children}
          {/* Dedicated container div for portaled content (Dialog, Select, Toast) inside the theme scope */}
          <div id={PORTAL_ROOT_ID} className="sf-portal-container" />
        </div>
      </SfPortalProvider>
    </SfThemeProvider>
  );
}
