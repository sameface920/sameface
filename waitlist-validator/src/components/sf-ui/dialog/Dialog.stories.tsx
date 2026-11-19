"use client";

import React, { useState } from "react";
import type { Meta, StoryObj } from "../types/stories";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogClose,
  AlertDialog,
  useConfirm,
} from "./Dialog";
import { Button } from "../button";

const meta: Meta = {
  title: "Components/sf-ui/Dialog",
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Radix-based modal Dialog with focus trapping, scroll restoration, AlertDialog, and useConfirm() hook.",
      },
    },
  },
};

export default meta;

export const Default: StoryObj = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open Basic Dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Studio Preferences</DialogTitle>
          <DialogDescription>Configure default video render resolution and framerate.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p>Render defaults: 4K 60fps locked face avatar.</p>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Dismiss</Button>
          </DialogClose>
          <Button variant="primary">Apply</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const SizeSm: StoryObj = {
  render: () => (
    <Dialog size="sm">
      <DialogTrigger asChild>
        <Button size="sm">Small Modal</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Quick Note</DialogTitle>
        </DialogHeader>
        <DialogBody>Compact notification modal.</DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button size="sm">Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const SizeMd: StoryObj = {
  render: () => (
    <Dialog size="md">
      <DialogTrigger asChild>
        <Button size="md">Medium Modal</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Standard Modal</DialogTitle>
          <DialogDescription>Standard width modal content container.</DialogDescription>
        </DialogHeader>
        <DialogBody>Standard sizing across viewports.</DialogBody>
      </DialogContent>
    </Dialog>
  ),
};

export const SizeLg: StoryObj = {
  render: () => (
    <Dialog size="lg">
      <DialogTrigger asChild>
        <Button size="lg">Large Modal</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Full Generation Inspector</DialogTitle>
          <DialogDescription>Deep inspection view for generated clips.</DialogDescription>
        </DialogHeader>
        <DialogBody>Spacious workspace for media review.</DialogBody>
      </DialogContent>
    </Dialog>
  ),
};

export const MobileBottomSheet: StoryObj = {
  render: () => (
    <Dialog size="lg">
      <DialogTrigger asChild>
        <Button>Open Bottom Sheet</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mobile Panel</DialogTitle>
          <DialogDescription>Responsive full-width bottom sheet layout on touch devices.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p>Touch-friendly dismiss handle and padding.</p>
        </DialogBody>
      </DialogContent>
    </Dialog>
  ),
};

export const LongScrollingContent: StoryObj = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open Long Dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>License Agreement Terms</DialogTitle>
          <DialogDescription>Review complete generation licensing.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {Array.from({ length: 15 }, (_, i) => (
            <p key={i} style={{ marginBottom: "12px" }}>
              Clause #{i + 1}: The AI generation pipeline maintains character biometric facial anchors across all rendered frames.
            </p>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>I Understand</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const NestedDialogs: StoryObj = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Parent Dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Parent Window</DialogTitle>
          <DialogDescription>A dialog containing a nested confirmation modal.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <Dialog size="sm">
            <DialogTrigger asChild>
              <Button variant="secondary">Open Child Dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Child Modal</DialogTitle>
              </DialogHeader>
              <DialogBody>Nested modal properly traps focus.</DialogBody>
            </DialogContent>
          </Dialog>
        </DialogBody>
      </DialogContent>
    </Dialog>
  ),
};

export const AlertDialogDestructiveFlow: StoryObj = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    return (
      <div>
        <Button variant="danger" onClick={() => setOpen(true)}>
          Delete Character
        </Button>
        <AlertDialog
          open={open}
          onOpenChange={setOpen}
          title="Permanently Delete Character Model?"
          description="This action cannot be undone. All trained face anchors will be wiped from cloud storage."
          confirmLabel={loading ? "Deleting..." : "Yes, Delete"}
          cancelLabel="Keep Model"
          tone="danger"
          loading={loading}
          onConfirm={async () => {
            setLoading(true);
            await new Promise((r) => setTimeout(r, 600));
            setLoading(false);
            setOpen(false);
          }}
        />
      </div>
    );
  },
};

export const PreventCloseWhilePending: StoryObj = {
  render: () => (
    <Dialog preventClose>
      <DialogTrigger asChild>
        <Button>Open Locked Dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Processing Video Render</DialogTitle>
          <DialogDescription>Outside click and Escape key dismissal are blocked while active.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <p>Please wait while the server compiles frames.</p>
        </DialogBody>
      </DialogContent>
    </Dialog>
  ),
};

export const RTL: StoryObj = {
  render: () => (
    <div dir="rtl">
      <Dialog>
        <DialogTrigger asChild>
          <Button>فتح النافذة (RTL)</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>نافذة منبثقة</DialogTitle>
            <DialogDescription>محتوى عربي داخل نافذة منبثقة مع اتجاه من اليمين لليسار.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  ),
};

export const Dark: StoryObj = {
  render: () => (
    <div data-sf-theme="dark">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="primary">Dark Modal Trigger</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dark Surface Dialog</DialogTitle>
            <DialogDescription>Tokens properly inherit from theme context.</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  ),
};

export const ForcedColors: StoryObj = {
  render: () => (
    <div style={{ forcedColorAdjust: "auto" }}>
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline">High Contrast Dialog</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>High Contrast Borders</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  ),
};

export const ReducedMotion: StoryObj = {
  render: () => (
    <div data-sf-motion="reduced">
      <Dialog>
        <DialogTrigger asChild>
          <Button>Instant Modal (No Animation)</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reduced Motion</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  ),
};

export const Controlled: StoryObj = {
  render: () => {
    const [open, setOpen] = useState(false);
    return (
      <div>
        <Button onClick={() => setOpen(true)}>External Toggle ({open ? "Open" : "Closed"})</Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Controlled Dialog</DialogTitle>
            </DialogHeader>
            <DialogBody>State is synchronized via React state.</DialogBody>
            <DialogFooter>
              <Button onClick={() => setOpen(false)}>Close Externally</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  },
};

export const Uncontrolled: StoryObj = {
  render: () => (
    <Dialog defaultOpen={false}>
      <DialogTrigger asChild>
        <Button>Uncontrolled Dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Uncontrolled State</DialogTitle>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  ),
};

export const AllStates: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
      <Dialog size="sm">
        <DialogTrigger asChild>
          <Button size="sm">Small</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Small</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <Dialog size="md">
        <DialogTrigger asChild>
          <Button size="md">Medium</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Medium</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <Dialog size="lg">
        <DialogTrigger asChild>
          <Button size="lg">Large</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Large</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  ),
};
