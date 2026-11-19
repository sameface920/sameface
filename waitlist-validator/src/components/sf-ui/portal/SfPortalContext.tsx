"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

/**
 * SfPortalContext
 *
 * Ensures all portaled elements (Radix Dialog, Select, Toast) render INSIDE
 * the scoped [data-sf-theme] / #sf-theme-root container rather than document.body.
 * This guarantees that all --sf-* design tokens and scoped themes apply to portaled content.
 */

interface SfPortalContextValue {
  container: HTMLElement | null;
  portalRootId: string;
}

const SfPortalContext = createContext<SfPortalContextValue>({
  container: null,
  portalRootId: "sf-portal-root",
});

export const PORTAL_ROOT_ID = "sf-portal-root";

export function SfPortalProvider({
  children,
  portalRootId = PORTAL_ROOT_ID,
}: {
  children: ReactNode;
  portalRootId?: string;
}) {
  const [container, setContainer] = useState<HTMLElement | null>(null);

  useEffect(() => {
    // Look for the dedicated portal root inside #sf-theme-root
    const el = document.getElementById(portalRootId) || document.getElementById("sf-theme-root");
    if (el) {
      setContainer(el);
    }
  }, [portalRootId]);

  return (
    <SfPortalContext.Provider value={{ container, portalRootId }}>
      {children}
    </SfPortalContext.Provider>
  );
}

export function useSfPortalContainer(): HTMLElement | null {
  const { container } = useContext(SfPortalContext);
  if (typeof window === "undefined") return null;
  return container || document.getElementById(PORTAL_ROOT_ID) || document.getElementById("sf-theme-root");
}
