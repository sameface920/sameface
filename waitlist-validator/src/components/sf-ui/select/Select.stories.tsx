"use client";

import React, { useState } from "react";
import type { Meta, StoryObj } from "../types/stories";
import { Select } from "./Select";
import type { SelectOption, SelectProps } from "./Select";

const standardOptions: SelectOption[] = [
  { value: "creator", label: "Solo Creator", description: "Standard generation allowance" },
  { value: "studio", label: "Studio Production", description: "Multi-seat concurrency" },
  { value: "enterprise", label: "Enterprise Custom", description: "Dedicated API pipeline" },
];

const meta: Meta<SelectProps> = {
  title: "Components/sf-ui/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Radix-based accessible Select and mobile-native Select with collision awareness and keyboard navigation.",
      },
    },
  },
};

export default meta;

export const Default: StoryObj<SelectProps> = {
  render: () => <Select options={standardOptions} placeholder="Choose role" aria-label="Choose role" />,
};

export const SizeSm: StoryObj<SelectProps> = {
  render: () => <Select size="sm" options={standardOptions} placeholder="Small (32px)" aria-label="Small (32px)" />,
};

export const SizeMd: StoryObj<SelectProps> = {
  render: () => <Select size="md" options={standardOptions} placeholder="Medium (40px)" aria-label="Medium (40px)" />,
};

export const SizeLg: StoryObj<SelectProps> = {
  render: () => <Select size="lg" options={standardOptions} placeholder="Large (48px)" aria-label="Large (48px)" />,
};

export const Disabled: StoryObj<SelectProps> = {
  render: () => <Select disabled options={standardOptions} defaultValue="studio" aria-label="Studio Production" />,
};

export const InvalidOrError: StoryObj<SelectProps> = {
  render: () => <Select invalid options={standardOptions} placeholder="Invalid selection" aria-label="Invalid selection" />,
};

export const Loading: StoryObj<SelectProps> = {
  render: () => <Select loading options={[]} placeholder="Loading accounts..." aria-label="Loading accounts..." />,
};

export const GroupedWithDescriptions: StoryObj<SelectProps> = {
  render: () => (
    <Select
      options={standardOptions}
      defaultValue="studio"
      aria-label="Role selection"
    />
  ),
};

export const ThreeOptions: StoryObj<SelectProps> = {
  render: () => (
    <Select
      options={[
        { value: "opt1", label: "Option One" },
        { value: "opt2", label: "Option Two" },
        { value: "opt3", label: "Option Three" },
      ]}
      defaultValue="opt1"
      aria-label="Three options"
    />
  ),
};

export const FiftyOptions: StoryObj<SelectProps> = {
  render: () => {
    const opts = Array.from({ length: 50 }, (_, i) => ({
      value: `item-${i + 1}`,
      label: `Catalogue Item #${i + 1}`,
    }));
    return <Select options={opts} placeholder="Select from 50 options" aria-label="50 options" />;
  },
};

export const FiveHundredOptions: StoryObj<SelectProps> = {
  render: () => {
    const opts = Array.from({ length: 500 }, (_, i) => ({
      value: `item-${i + 1}`,
      label: `Batch Item #${i + 1}`,
    }));
    return <Select options={opts} placeholder="Select from 500 options" aria-label="500 options" />;
  },
};

export const EmptyAndLoadingStates: StoryObj<SelectProps> = {
  render: () => (
    <div style={{ display: "flex", gap: "12px", flexDirection: "column" }}>
      <Select options={[]} emptyText="No models found in workspace" placeholder="Select model" aria-label="Empty select" />
      <Select options={[]} loading placeholder="Synchronizing..." aria-label="Loading select" />
    </div>
  ),
};

export const NativeVariant: StoryObj<SelectProps> = {
  render: () => (
    <Select
      native
      options={standardOptions}
      defaultValue="creator"
      aria-label="Mobile native select"
    />
  ),
};

export const ViewportCollision: StoryObj<SelectProps> = {
  render: () => (
    <div style={{ marginTop: "240px" }}>
      <Select options={standardOptions} placeholder="Collision aware popper" aria-label="Collision test" />
    </div>
  ),
};

export const RTL: StoryObj = {
  render: () => (
    <div dir="rtl" style={{ maxWidth: "320px" }}>
      <Select
        options={[
          { value: "ar-1", label: "الخيار الأول" },
          { value: "ar-2", label: "الخيار الثاني" },
        ]}
        defaultValue="ar-1"
        aria-label="اختيار"
      />
    </div>
  ),
};

export const Dark: StoryObj = {
  render: () => (
    <div data-sf-theme="dark" style={{ padding: "16px", background: "var(--sf-bg-surface)", maxWidth: "320px" }}>
      <Select options={standardOptions} defaultValue="studio" aria-label="Dark select" />
    </div>
  ),
};

export const ForcedColors: StoryObj = {
  render: () => (
    <div style={{ forcedColorAdjust: "auto", maxWidth: "320px" }}>
      <Select options={standardOptions} defaultValue="creator" aria-label="High contrast select" />
    </div>
  ),
};

export const ReducedMotion: StoryObj = {
  render: () => (
    <div data-sf-motion="reduced" style={{ maxWidth: "320px" }}>
      <Select options={standardOptions} defaultValue="creator" aria-label="Reduced motion select" />
    </div>
  ),
};

export const Controlled: StoryObj = {
  render: () => {
    const [val, setVal] = useState("studio");
    return (
      <div style={{ maxWidth: "320px" }}>
        <Select options={standardOptions} value={val} onValueChange={setVal} aria-label="Controlled select" />
        <p style={{ marginTop: "8px", fontSize: "14px" }}>Selected: {val}</p>
      </div>
    );
  },
};

export const Uncontrolled: StoryObj = {
  render: () => <Select options={standardOptions} defaultValue="creator" aria-label="Uncontrolled select" />,
};

export const AllStates: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "360px" }}>
      <Select size="sm" options={standardOptions} defaultValue="creator" aria-label="Small" />
      <Select size="md" options={standardOptions} defaultValue="studio" aria-label="Medium" />
      <Select size="lg" options={standardOptions} defaultValue="enterprise" aria-label="Large" />
      <Select disabled options={standardOptions} defaultValue="creator" aria-label="Disabled" />
      <Select invalid options={standardOptions} defaultValue="studio" aria-label="Invalid" />
      <Select native options={standardOptions} defaultValue="creator" aria-label="Native" />
    </div>
  ),
};
