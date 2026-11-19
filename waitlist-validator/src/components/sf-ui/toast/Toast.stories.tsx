"use client";

import React from "react";
import type { Meta, StoryObj } from "../types/stories";
import { toast, SfToastProvider } from "./Toast";
import { Button } from "../button";

const meta: Meta = {
  title: "Components/sf-ui/Toast",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Imperative toast notification queue with semantic tones, swipe-to-dismiss, and polite/assertive regions.",
      },
    },
  },
};

export default meta;

export const Default: StoryObj = {
  render: () => (
    <Button onClick={() => toast("Standard notification message.")}>
      Trigger Default Toast
    </Button>
  ),
};

export const AllTones: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
      <Button variant="primary" onClick={() => toast.success("Character avatar compiled successfully!")}>
        Success
      </Button>
      <Button variant="danger" onClick={() => toast.error("Failed to render video: GPU timeout.", { persistent: true })}>
        Error (Persistent)
      </Button>
      <Button variant="outline" onClick={() => toast.warning("Low generation tokens remaining on account.")}>
        Warning
      </Button>
      <Button variant="ghost" onClick={() => toast.info("New facial animation preset downloaded.")}>
        Info
      </Button>
    </div>
  ),
};

export const ActionButton: StoryObj = {
  render: () => (
    <Button
      onClick={() =>
        toast("Character model deleted.", {
          action: {
            label: "Undo",
            onClick: () => toast.success("Deletion reverted!"),
          },
        })
      }
    >
      Toast with Action
    </Button>
  ),
};

export const PromiseToast: StoryObj = {
  render: () => (
    <Button
      onClick={() => {
        const fakePromise = new Promise<{ id: string }>((resolve, reject) => {
          setTimeout(() => {
            if (Math.random() > 0.3) resolve({ id: "vid-402" });
            else reject(new Error("Network glitch"));
          }, 1500);
        });
        toast.promise(fakePromise, {
          loading: "Rendering animation keyframes...",
          success: (data) => `Clip ${data.id} compiled successfully!`,
          error: "Compilation failed. Please retry.",
        });
      }}
    >
      Trigger Promise Toast
    </Button>
  ),
};

export const PersistentError: StoryObj = {
  render: () => (
    <Button
      variant="danger"
      onClick={() =>
        toast.error("Critical authentication token expired. Re-login required.", {
          persistent: true,
        })
      }
    >
      Persistent Error Toast
    </Button>
  ),
};

export const QueueMoreThanThree: StoryObj = {
  render: () => (
    <Button
      onClick={() => {
        toast.info("Queued Toast #1");
        toast.info("Queued Toast #2");
        toast.info("Queued Toast #3");
        toast.info("Queued Toast #4 (Queued)");
        toast.info("Queued Toast #5 (Queued)");
      }}
    >
      Enqueue 5 Toasts (Max 3 Visible)
    </Button>
  ),
};

export const PauseOnHover: StoryObj = {
  render: () => (
    <Button
      onClick={() =>
        toast("Hover over this toast to freeze its auto-dismiss timer.", {
          duration: 3000,
        })
      }
    >
      Pause On Hover Toast
    </Button>
  ),
};

export const Positions: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: "8px" }}>
      <Button onClick={() => toast("Bottom right alert")}>Bottom Right</Button>
    </div>
  ),
};

export const RTL: StoryObj = {
  render: () => (
    <div dir="rtl">
      <Button onClick={() => toast.success("تم حفظ التغييرات بنجاح!")}>
        إشعار عربي (RTL)
      </Button>
    </div>
  ),
};

export const Dark: StoryObj = {
  render: () => (
    <div data-sf-theme="dark">
      <Button onClick={() => toast.info("Dark surface themed toast")}>Dark Toast</Button>
    </div>
  ),
};

export const ForcedColors: StoryObj = {
  render: () => (
    <div style={{ forcedColorAdjust: "auto" }}>
      <Button onClick={() => toast("High contrast system toast")}>High Contrast Toast</Button>
    </div>
  ),
};

export const ReducedMotion: StoryObj = {
  render: () => (
    <div data-sf-motion="reduced">
      <Button onClick={() => toast("Instant toast without transition animation")}>Reduced Motion</Button>
    </div>
  ),
};

export const Controlled: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: "8px" }}>
      <Button onClick={() => toast("Manual id toast", { id: "manual-toast" })}>Trigger #manual-toast</Button>
      <Button variant="outline" onClick={() => toast.dismiss("manual-toast")}>Dismiss #manual-toast</Button>
    </div>
  ),
};

export const Uncontrolled: StoryObj = {
  render: () => <Button onClick={() => toast("Auto dismiss toast")}>Trigger Auto Dismiss</Button>,
};

export const AllStates: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "320px" }}>
      <Button size="sm" onClick={() => toast.success("Success state")}>Success</Button>
      <Button size="sm" onClick={() => toast.error("Error state")}>Error</Button>
      <Button size="sm" onClick={() => toast.warning("Warning state")}>Warning</Button>
      <Button size="sm" onClick={() => toast.info("Info state")}>Info</Button>
    </div>
  ),
};
