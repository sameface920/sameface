"use client";

import React, { useState, useEffect, ReactNode } from "react";
import ReactDOM from "react-dom";
import * as RadixToast from "@radix-ui/react-toast";
import { useSfPortalContainer } from "../portal/SfPortalContext";
import { useSfI18n } from "../utils/i18n";
import { toastStore, ToastData, ToastPosition } from "./toastStore";
import styles from "./Toast.module.css";

export interface SfToastProviderProps {
  children?: ReactNode;
  position?: ToastPosition;
  duration?: number;
}

function getDefaultIcon(tone: ToastData["tone"]) {
  switch (tone) {
    case "success":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      );
    case "warning":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      );
    case "error":
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="15" y1="9" x2="9" y2="15"></line>
          <line x1="9" y1="9" x2="15" y2="15"></line>
        </svg>
      );
    case "info":
    default:
      return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
      );
  }
}

export function SfToastProvider({
  children,
  position = "bottom-right",
  duration = 5000,
}: SfToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const portalContainer = useSfPortalContainer();
  const i18n = useSfI18n();

  useEffect(() => {
    return toastStore.subscribe((updated) => {
      setToasts(updated);
    });
  }, []);

  return (
    <RadixToast.Provider swipeDirection="right" duration={duration}>
      {children}

      <div style={{ display: "contents" }}>
        {toasts.map((t) => {
          const isAssertive = t.tone === "error" || t.tone === "warning";

          return (
            <RadixToast.Root
              key={t.id}
              open={t.open}
              duration={t.duration}
              onOpenChange={(open) => {
                if (!open) toastStore.dismiss(t.id);
              }}
              data-tone={t.tone}
              className={styles.root}
            >
              <div className={styles.iconSlot} aria-hidden="true">
                {t.icon || getDefaultIcon(t.tone)}
              </div>

              <div
                className={styles.content}
                role={isAssertive ? "alert" : "status"}
                aria-live={isAssertive ? "assertive" : "polite"}
              >
                <RadixToast.Title className={styles.title}>{t.title}</RadixToast.Title>
                {t.description && (
                  <RadixToast.Description className={styles.description}>
                    {t.description}
                  </RadixToast.Description>
                )}
                {t.action && (
                  <RadixToast.Action asChild altText={t.action.altText || t.action.label}>
                    <button
                      type="button"
                      className={styles.actionButton}
                      onClick={t.action.onClick}
                    >
                      {t.action.label}
                    </button>
                  </RadixToast.Action>
                )}
              </div>

              <RadixToast.Close asChild>
                <button
                  type="button"
                  className={styles.closeButton}
                  aria-label={i18n.dismiss}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </RadixToast.Close>
            </RadixToast.Root>
          );
        })}
      </div>

      {portalContainer && typeof document !== "undefined"
        ? ReactDOM.createPortal(
            <RadixToast.Viewport
              data-position={position}
              className={styles.viewport}
              aria-label={i18n.notifications}
            />,
            portalContainer
          )
        : (
            <RadixToast.Viewport
              data-position={position}
              className={styles.viewport}
              aria-label={i18n.notifications}
            />
          )}
    </RadixToast.Provider>
  );
}

export { toast } from "./toastStore";
