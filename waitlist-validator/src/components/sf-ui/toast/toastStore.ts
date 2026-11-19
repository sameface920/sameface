"use client";

import { ReactNode } from "react";

export type ToastTone = "info" | "success" | "warning" | "error";
export type ToastPosition = "top-right" | "top-center" | "bottom-right" | "bottom-center";

export interface ToastAction {
  label: string;
  onClick: () => void;
  altText?: string;
}

export interface ToastData {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  duration?: number;
  persistent?: boolean;
  action?: ToastAction;
  icon?: ReactNode;
  open: boolean;
}

export type ToastOptions = Omit<Partial<ToastData>, "id" | "open"> & {
  id?: string;
};

type Listener = (toasts: ToastData[]) => void;

class ToastStore {
  private toasts: ToastData[] = [];
  private queue: ToastData[] = [];
  private listeners: Set<Listener> = new Set();
  private maxVisible = 3;
  private count = 0;

  private notify() {
    this.listeners.forEach((listener) => listener([...this.toasts]));
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener([...this.toasts]);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): ToastData[] {
    return this.toasts;
  }

  private getDefaultDuration(tone?: ToastTone): number {
    switch (tone) {
      case "error":
        return 10000;
      case "warning":
        return 8000;
      case "success":
      case "info":
      default:
        return 5000;
    }
  }

  public add(title: ReactNode, options: ToastOptions = {}): string {
    const id = options.id || `toast-${Date.now()}-${++this.count}`;
    const duration = options.persistent
      ? Infinity
      : options.duration ?? this.getDefaultDuration(options.tone);

    const newToast: ToastData = {
      id,
      title,
      description: options.description,
      tone: options.tone || "info",
      duration,
      persistent: options.persistent,
      action: options.action,
      icon: options.icon,
      open: true,
    };

    // Deduplicate by ID
    const existingIndex = this.toasts.findIndex((t) => t.id === id);
    if (existingIndex !== -1) {
      this.toasts[existingIndex] = newToast;
      this.notify();
      return id;
    }

    if (this.toasts.length < this.maxVisible) {
      this.toasts = [...this.toasts, newToast];
    } else {
      this.queue.push(newToast);
    }

    this.notify();
    return id;
  }

  public update(id: string, updates: Partial<ToastData>) {
    this.toasts = this.toasts.map((t) => (t.id === id ? { ...t, ...updates } : t));
    this.queue = this.queue.map((t) => (t.id === id ? { ...t, ...updates } : t));
    this.notify();
  }

  public dismiss(id: string) {
    this.toasts = this.toasts.map((t) => (t.id === id ? { ...t, open: false } : t));
    this.notify();

    // After animation frame / delay, clean up and pull from queue
    setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id);
      if (this.queue.length > 0 && this.toasts.length < this.maxVisible) {
        const nextToast = this.queue.shift();
        if (nextToast) {
          this.toasts = [...this.toasts, nextToast];
        }
      }
      this.notify();
    }, 200);
  }

  public dismissAll() {
    this.queue = [];
    this.toasts = [];
    this.notify();
  }
}

// Client-only singleton; SSR-safe checks
export const toastStore = new ToastStore();

export interface ToastFn {
  (title: ReactNode, options?: ToastOptions): string;
  success: (title: ReactNode, options?: ToastOptions) => string;
  error: (title: ReactNode, options?: ToastOptions) => string;
  warning: (title: ReactNode, options?: ToastOptions) => string;
  info: (title: ReactNode, options?: ToastOptions) => string;
  promise: <T>(
    promise: Promise<T>,
    messages: {
      loading: ReactNode;
      success: ReactNode | ((data: T) => ReactNode);
      error: ReactNode | ((err: unknown) => ReactNode);
    },
    options?: ToastOptions
  ) => Promise<T>;
  update: (id: string, updates: Partial<ToastData>) => void;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

export const toast: ToastFn = Object.assign(
  (title: ReactNode, options?: ToastOptions) => toastStore.add(title, options),
  {
    success: (title: ReactNode, options?: ToastOptions) =>
      toastStore.add(title, { ...options, tone: "success" }),
    error: (title: ReactNode, options?: ToastOptions) =>
      toastStore.add(title, { ...options, tone: "error" }),
    warning: (title: ReactNode, options?: ToastOptions) =>
      toastStore.add(title, { ...options, tone: "warning" }),
    info: (title: ReactNode, options?: ToastOptions) =>
      toastStore.add(title, { ...options, tone: "info" }),
    promise: async <T>(
      promise: Promise<T>,
      messages: {
        loading: ReactNode;
        success: ReactNode | ((data: T) => ReactNode);
        error: ReactNode | ((err: unknown) => ReactNode);
      },
      options?: ToastOptions
    ): Promise<T> => {
      const id = toastStore.add(messages.loading, {
        ...options,
        persistent: true,
        tone: "info",
      });

      try {
        const result = await promise;
        const successMsg =
          typeof messages.success === "function" ? messages.success(result) : messages.success;
        toastStore.update(id, {
          title: successMsg,
          tone: "success",
          persistent: false,
          duration: 4000,
        });
        return result;
      } catch (err) {
        const errorMsg =
          typeof messages.error === "function" ? messages.error(err) : messages.error;
        toastStore.update(id, {
          title: errorMsg,
          tone: "error",
          persistent: false,
          duration: 7000,
        });
        throw err;
      }
    },
    update: (id: string, updates: Partial<ToastData>) => toastStore.update(id, updates),
    dismiss: (id: string) => toastStore.dismiss(id),
    dismissAll: () => toastStore.dismissAll(),
  }
);
