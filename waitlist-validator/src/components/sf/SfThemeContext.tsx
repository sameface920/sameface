"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import type { SfThemeMode } from "../../../tokens/types";

interface SfThemeContextValue {
  theme: SfThemeMode;
  resolvedTheme: "light" | "dark";
  setTheme: (mode: SfThemeMode) => void;
}

const SfThemeContext = createContext<SfThemeContextValue | null>(null);

const defaultThemeContext: SfThemeContextValue = {
  theme: "system",
  resolvedTheme: "dark",
  setTheme: () => {},
};

export function useSfTheme(): SfThemeContextValue {
  const ctx = useContext(SfThemeContext);
  if (!ctx) {
    return defaultThemeContext;
  }
  return ctx;
}

interface SfThemeProviderProps {
  children: ReactNode;
  initialTheme?: SfThemeMode;
}

export function SfThemeProvider({
  children,
  initialTheme = "system",
}: SfThemeProviderProps) {
  const [theme, setThemeState] = useState<SfThemeMode>(initialTheme);
  const [systemIsDark, setSystemIsDark] = useState<boolean>(false);

  // Determine system preference
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemIsDark(mql.matches);

    const handler = (e: MediaQueryListEvent) => {
      setSystemIsDark(e.matches);
    };

    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  // Read saved preference from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem("sf-theme");
      if (stored === "light" || stored === "dark" || stored === "system") {
        setThemeState(stored);
      }
    } catch {
      // localStorage may be disabled in private mode
    }
  }, []);

  // Sync across tabs via window storage event
  useEffect(() => {
    if (typeof window === "undefined") return;

    const onStorage = (e: StorageEvent) => {
      if (e.key === "sf-theme" && e.newValue) {
        const val = e.newValue;
        if (val === "light" || val === "dark" || val === "system") {
          setThemeState(val);
          const rootEl = document.getElementById("sf-theme-root");
          if (rootEl) {
            rootEl.setAttribute("data-sf-theme", val);
          }
        }
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setTheme = useCallback((newMode: SfThemeMode) => {
    if (newMode !== "light" && newMode !== "dark" && newMode !== "system") {
      return;
    }

    const rootEl = document.getElementById("sf-theme-root");

    // 1. Temporarily disable transitions during theme switch
    if (rootEl) {
      rootEl.classList.add("sf-disable-transitions");
      rootEl.setAttribute("data-sf-theme", newMode);
    }

    setThemeState(newMode);

    // 2. Persist to localStorage
    try {
      localStorage.setItem("sf-theme", newMode);
    } catch {
      // Ignore storage errors
    }

    // 3. Persist to cookie (1 year, SameSite=Lax)
    try {
      document.cookie = `sf-theme=${newMode}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore cookie errors
    }

    // 4. Re-enable transitions after paint
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (rootEl) {
            rootEl.classList.remove("sf-disable-transitions");
          }
        }, 50);
      });
    }
  }, []);

  const resolvedTheme =
    theme === "system" ? (systemIsDark ? "dark" : "light") : theme;

  return (
    <SfThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </SfThemeContext.Provider>
  );
}
