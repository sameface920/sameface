"use client";

import React, { createContext, useContext, ReactNode } from "react";

export interface SfI18nMessages {
  close: string;
  dismiss: string;
  loading: string;
  showPassword: string;
  hidePassword: string;
  clear: string;
  notifications: string;
  required: string;
  undo: string;
  noOptions: string;
  more: string;
  previous: string;
  next: string;
  cancel: string;
  confirm: string;
  error: string;
  charCount: (current: number, max: number) => string;
}

export const defaultSfMessages: SfI18nMessages = {
  close: "Close",
  dismiss: "Dismiss",
  loading: "Loading...",
  showPassword: "Show password",
  hidePassword: "Hide password",
  clear: "Clear input",
  notifications: "Notifications",
  required: "Required",
  undo: "Undo",
  noOptions: "No options found",
  more: "More options",
  previous: "Previous",
  next: "Next",
  cancel: "Cancel",
  confirm: "Confirm",
  error: "Error",
  charCount: (current: number, max: number) => `${current} of ${max} characters`,
};

const SfI18nContext = createContext<SfI18nMessages>(defaultSfMessages);

export function SfI18nProvider({
  messages = defaultSfMessages,
  children,
}: {
  messages?: Partial<SfI18nMessages>;
  children: ReactNode;
}) {
  const merged = { ...defaultSfMessages, ...messages };
  return <SfI18nContext.Provider value={merged}>{children}</SfI18nContext.Provider>;
}

export function useSfI18n(): SfI18nMessages {
  return useContext(SfI18nContext) || defaultSfMessages;
}
