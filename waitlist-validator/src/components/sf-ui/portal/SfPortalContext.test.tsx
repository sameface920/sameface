import React from "react";
import { render, screen, renderHook } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  SfPortalProvider,
  useSfPortalContainer,
  PORTAL_ROOT_ID,
} from "./SfPortalContext";

describe("SfPortalContext", () => {
  let themeRoot: HTMLElement;
  let portalRoot: HTMLElement;

  beforeEach(() => {
    themeRoot = document.createElement("div");
    themeRoot.id = "sf-theme-root";
    themeRoot.setAttribute("data-sf-theme", "dark");

    portalRoot = document.createElement("div");
    portalRoot.id = PORTAL_ROOT_ID;
    themeRoot.appendChild(portalRoot);

    document.body.appendChild(themeRoot);
  });

  afterEach(() => {
    document.body.removeChild(themeRoot);
  });

  it("resolves portal container inside sf-theme-root", () => {
    const { result } = renderHook(() => useSfPortalContainer(), {
      wrapper: ({ children }) => <SfPortalProvider>{children}</SfPortalProvider>,
    });

    expect(result.current).toBe(portalRoot);
    expect(result.current?.parentElement?.getAttribute("data-sf-theme")).toBe("dark");
  });

  it("falls back to theme root if portal root is not mounted yet", () => {
    portalRoot.remove();
    const { result } = renderHook(() => useSfPortalContainer(), {
      wrapper: ({ children }) => <SfPortalProvider>{children}</SfPortalProvider>,
    });

    expect(result.current).toBe(themeRoot);
  });
});
