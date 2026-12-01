"use client";

import React, {
  forwardRef,
  ReactNode,
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import * as RadixTabs from "@radix-ui/react-tabs";
import styles from "./Tabs.module.css";

export type TabsVariant = "underline" | "pill";
export type TabsSize = "sm" | "md" | "lg";
export type TabsOrientation = "horizontal" | "vertical";

interface TabsContextValue {
  variant: TabsVariant;
  size: TabsSize;
  orientation: TabsOrientation;
}

const TabsContext = createContext<TabsContextValue>({
  variant: "underline",
  size: "md",
  orientation: "horizontal",
});

export interface TabsProps extends RadixTabs.TabsProps {
  variant?: TabsVariant;
  size?: TabsSize;
  orientation?: TabsOrientation;
  className?: string;
}

export function Tabs({
  variant = "underline",
  size = "md",
  orientation = "horizontal",
  className = "",
  children,
  ...props
}: TabsProps) {
  return (
    <TabsContext.Provider value={{ variant, size, orientation }}>
      <RadixTabs.Root
        orientation={orientation}
        data-orientation={orientation}
        className={`${styles.root} ${className}`.trim()}
        {...props}
      >
        {children}
      </RadixTabs.Root>
    </TabsContext.Provider>
  );
}

export const TabsList = forwardRef<HTMLDivElement, RadixTabs.TabsListProps>(function TabsList(
  { className = "", children, ...props },
  ref
) {
  const { variant, orientation } = useContext(TabsContext);

  return (
    <RadixTabs.List
      ref={ref}
      data-variant={variant}
      data-orientation={orientation}
      className={`${styles.list} ${className}`.trim()}
      {...props}
    >
      {children}
    </RadixTabs.List>
  );
});

export interface TabsTriggerProps extends RadixTabs.TabsTriggerProps {
  icon?: ReactNode;
  badge?: number | string;
}

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { icon, badge, className = "", children, ...props },
  ref
) {
  const { variant, size } = useContext(TabsContext);

  return (
    <RadixTabs.Trigger
      ref={ref}
      data-variant={variant}
      data-size={size}
      className={`${styles.trigger} ${className}`.trim()}
      {...props}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      <span>{children}</span>
      {badge !== undefined && <span className={styles.badge}>{badge}</span>}
    </RadixTabs.Trigger>
  );
});

export interface TabsContentProps extends RadixTabs.TabsContentProps {
  lazy?: boolean;
  minHeight?: string | number;
}

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent(
  { lazy = false, minHeight, className = "", children, ...props },
  ref
) {
  const [hasBeenActive, setHasBeenActive] = useState(!lazy);
  const internalRef = useRef<HTMLDivElement | null>(null);

  // If lazy, wait until first mounted / visible
  return (
    <RadixTabs.Content
      ref={ref}
      style={minHeight ? { minHeight } : undefined}
      tabIndex={0}
      className={`${styles.content} ${className}`.trim()}
      {...props}
    >
      {children}
    </RadixTabs.Content>
  );
});

// ── useTabsSearchParam Hook ──
export function useTabsSearchParam(
  paramName: string,
  defaultValue: string,
  allowedValues?: string[]
): [string, (val: string) => void] {
  const [activeTab, setActiveTab] = useState<string>(defaultValue);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get(paramName);
    if (fromUrl && (!allowedValues || allowedValues.includes(fromUrl))) {
      setActiveTab(fromUrl);
    }
  }, [paramName, allowedValues]);

  const setTab = useCallback(
    (newTab: string) => {
      if (allowedValues && !allowedValues.includes(newTab)) return;
      setActiveTab(newTab);

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set(paramName, newTab);
        window.history.replaceState({}, "", url.toString());
      }
    },
    [paramName, allowedValues]
  );

  return [activeTab, setTab];
}
