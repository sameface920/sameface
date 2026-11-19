"use client";

import React, { useState } from "react";
import type { Meta, StoryObj } from "../types/stories";
import { Button, IconButton, ButtonGroup } from "./Button";
import type { ButtonProps } from "./Button";

const meta: Meta<ButtonProps> = {
  title: "Components/sf-ui/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Production Button and IconButton primitives. See docs/design/primitives.md#button for architectural specs.",
      },
    },
  },
};

export default meta;

export const Default: StoryObj<ButtonProps> = {
  render: () => <Button>Click me</Button>,
};

export const Primary: StoryObj<ButtonProps> = {
  render: () => <Button variant="primary">Primary Action</Button>,
};

export const Secondary: StoryObj<ButtonProps> = {
  render: () => <Button variant="secondary">Secondary Action</Button>,
};

export const Outline: StoryObj<ButtonProps> = {
  render: () => <Button variant="outline">Outline Action</Button>,
};

export const Ghost: StoryObj<ButtonProps> = {
  render: () => <Button variant="ghost">Ghost Action</Button>,
};

export const Danger: StoryObj<ButtonProps> = {
  render: () => <Button variant="danger">Delete Account</Button>,
};

export const Link: StoryObj<ButtonProps> = {
  render: () => <Button variant="link">Learn more</Button>,
};

export const SizeSm: StoryObj<ButtonProps> = {
  render: () => <Button size="sm">Small (32px)</Button>,
};

export const SizeMd: StoryObj<ButtonProps> = {
  render: () => <Button size="md">Medium (40px)</Button>,
};

export const SizeLg: StoryObj<ButtonProps> = {
  render: () => <Button size="lg">Large (48px)</Button>,
};

export const Disabled: StoryObj<ButtonProps> = {
  render: () => <Button disabled>Disabled Action</Button>,
};

export const Loading: StoryObj<ButtonProps> = {
  render: () => <Button loading loadingText="Saving changes...">Save</Button>,
};

export const LoadingWithoutLayoutShift: StoryObj<ButtonProps> = {
  render: () => (
    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
      <Button loading>Stable Width</Button>
      <Button>Stable Width</Button>
    </div>
  ),
};

export const LongContent: StoryObj<ButtonProps> = {
  render: () => (
    <div style={{ maxWidth: "240px" }}>
      <Button fullWidth>A very long action button text that wraps appropriately without layout breaks</Button>
    </div>
  ),
};

export const WithIcons: StoryObj<ButtonProps> = {
  render: () => (
    <div style={{ display: "flex", gap: "8px" }}>
      <Button leadingIcon={<span>←</span>}>Previous</Button>
      <Button trailingIcon={<span>→</span>}>Next</Button>
    </div>
  ),
};

export const IconButtonWithAccessibleName: StoryObj = {
  render: () => (
    <IconButton aria-label="Close modal dialog" icon={<span aria-hidden="true">✕</span>} />
  ),
};

export const AsChildLink: StoryObj = {
  render: () => (
    <Button asChild>
      <a href="#link-destination" rel="noopener noreferrer">
        Anchor as Button
      </a>
    </Button>
  ),
};

export const ButtonGroupStory: StoryObj = {
  name: "ButtonGroup",
  render: () => (
    <ButtonGroup label="View formatting options">
      <Button variant="outline">Day</Button>
      <Button variant="outline">Week</Button>
      <Button variant="outline">Month</Button>
    </ButtonGroup>
  ),
};

export const RTL: StoryObj = {
  render: () => (
    <div dir="rtl">
      <Button leadingIcon={<span>→</span>} trailingIcon={<span>←</span>}>
        إجراء تجريبي
      </Button>
    </div>
  ),
};

export const Dark: StoryObj = {
  render: () => (
    <div data-sf-theme="dark" style={{ padding: "16px", background: "var(--sf-bg-surface)" }}>
      <Button variant="primary">Dark Primary</Button>
    </div>
  ),
};

export const ForcedColors: StoryObj = {
  render: () => (
    <div style={{ forcedColorAdjust: "auto" }}>
      <Button variant="outline">Forced Colors</Button>
    </div>
  ),
};

export const ReducedMotion: StoryObj = {
  render: () => (
    <div data-sf-motion="reduced">
      <Button loading>Static Spinner</Button>
    </div>
  ),
};

export const Controlled: StoryObj = {
  render: () => {
    const [clicks, setClicks] = useState(0);
    return <Button onClick={() => setClicks((c) => c + 1)}>Clicked: {clicks}</Button>;
  },
};

export const Uncontrolled: StoryObj = {
  render: () => <Button type="submit">Submit Native</Button>,
};

export const AllStates: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, auto)", gap: "12px", alignItems: "center" }}>
      <Button variant="primary" size="sm">Primary Sm</Button>
      <Button variant="primary" size="md">Primary Md</Button>
      <Button variant="primary" size="lg">Primary Lg</Button>

      <Button variant="secondary" size="sm">Secondary Sm</Button>
      <Button variant="secondary" size="md">Secondary Md</Button>
      <Button variant="secondary" size="lg">Secondary Lg</Button>

      <Button variant="outline" size="sm" disabled>Disabled Sm</Button>
      <Button variant="outline" size="md" loading>Loading Md</Button>
      <Button variant="danger" size="lg">Danger Lg</Button>
    </div>
  ),
};
