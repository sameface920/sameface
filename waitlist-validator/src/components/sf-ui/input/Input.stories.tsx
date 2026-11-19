"use client";

import React, { useState } from "react";
import type { Meta, StoryObj } from "../types/stories";
import { Input } from "./Input";
import type { InputProps } from "./Input";
import { FormField, FormLabel, FormDescription, FormErrorMessage } from "../form";

const meta: Meta<InputProps> = {
  title: "Components/sf-ui/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Accessible, themeable Input primitive with FormField integration, password reveal, and character count.",
      },
    },
  },
};

export default meta;

export const Default: StoryObj<InputProps> = {
  render: () => <Input placeholder="Enter your name" aria-label="Full name" />,
};

export const SizeSm: StoryObj<InputProps> = {
  render: () => <Input size="sm" placeholder="Small (32px)" aria-label="Small input" />,
};

export const SizeMd: StoryObj<InputProps> = {
  render: () => <Input size="md" placeholder="Medium (40px)" aria-label="Medium input" />,
};

export const SizeLg: StoryObj<InputProps> = {
  render: () => <Input size="lg" placeholder="Large (48px)" aria-label="Large input" />,
};

export const Disabled: StoryObj<InputProps> = {
  render: () => <Input disabled value="disabled@example.com" aria-label="Email" />,
};

export const InvalidOrError: StoryObj<InputProps> = {
  render: () => <Input invalid value="invalid-email" aria-label="Email" />,
};

export const PasswordReveal: StoryObj<InputProps> = {
  render: () => <Input type="password" defaultValue="superSecret123!" aria-label="Password" />,
};

export const Clearable: StoryObj<InputProps> = {
  render: () => <Input clearable defaultValue="Clearable search query" aria-label="Search" />,
};

export const Adornments: StoryObj<InputProps> = {
  render: () => (
    <Input
      startAdornment={<span aria-hidden="true">$</span>}
      endAdornment={<span aria-hidden="true">USD</span>}
      defaultValue="149.00"
      aria-label="Price"
    />
  ),
};

export const CharacterCount: StoryObj<InputProps> = {
  render: () => (
    <Input
      showCount
      maxLength={50}
      defaultValue="Limited biography snippet"
      aria-label="Bio preview"
    />
  ),
};

export const AutofillStyle: StoryObj<InputProps> = {
  render: () => (
    <Input
      type="email"
      autoComplete="email"
      defaultValue="autofill-test@sameface.in"
      aria-label="Autofilled email"
    />
  ),
};

export const NumberInput: StoryObj<InputProps> = {
  render: () => <Input type="number" min={1} max={100} defaultValue="42" aria-label="Quantity" />,
};

export const FormFieldWithDescriptionAndError: StoryObj = {
  render: () => (
    <FormField id="email" required invalid>
      <FormLabel>Work Email</FormLabel>
      <Input type="email" defaultValue="not-an-email" />
      <FormDescription>We will only use this for studio security verification.</FormDescription>
      <FormErrorMessage>Please enter a valid corporate email address.</FormErrorMessage>
    </FormField>
  ),
};

export const ReactHookFormZod: StoryObj = {
  render: () => {
    const [val, setVal] = useState("");
    const [err, setErr] = useState("");
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!val.includes("@")) setErr("Email must contain an @ symbol.");
      else setErr("");
    };
    return (
      <form onSubmit={handleSubmit} style={{ maxWidth: "320px" }}>
        <FormField id="zod-email" invalid={Boolean(err)} required>
          <FormLabel>Account Email</FormLabel>
          <Input value={val} onChange={(e) => setVal(e.target.value)} />
          {err && <FormErrorMessage>{err}</FormErrorMessage>}
        </FormField>
      </form>
    );
  },
};

export const RTL: StoryObj = {
  render: () => (
    <div dir="rtl" style={{ maxWidth: "320px" }}>
      <Input placeholder="أدخل اسمك هنا" aria-label="الاسم الكامل" clearable defaultValue="نص تجريبي" />
    </div>
  ),
};

export const Dark: StoryObj = {
  render: () => (
    <div data-sf-theme="dark" style={{ padding: "16px", background: "var(--sf-bg-surface)", maxWidth: "320px" }}>
      <Input placeholder="Dark theme input" aria-label="Dark input" />
    </div>
  ),
};

export const ForcedColors: StoryObj = {
  render: () => (
    <div style={{ forcedColorAdjust: "auto", maxWidth: "320px" }}>
      <Input defaultValue="High contrast mode" aria-label="High contrast input" />
    </div>
  ),
};

export const ReducedMotion: StoryObj = {
  render: () => (
    <div data-sf-motion="reduced" style={{ maxWidth: "320px" }}>
      <Input placeholder="Reduced motion" aria-label="Reduced motion input" />
    </div>
  ),
};

export const Controlled: StoryObj = {
  render: () => {
    const [text, setText] = useState("Controlled value");
    return <Input value={text} onChange={(e) => setText(e.target.value)} aria-label="Controlled" />;
  },
};

export const Uncontrolled: StoryObj = {
  render: () => <Input defaultValue="Default uncontrolled" aria-label="Uncontrolled" />,
};

export const AllStates: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxWidth: "360px" }}>
      <Input size="sm" placeholder="Small default" aria-label="Small" />
      <Input size="md" placeholder="Medium default" aria-label="Medium" />
      <Input size="lg" placeholder="Large default" aria-label="Large" />
      <Input invalid defaultValue="Invalid state" aria-label="Invalid" />
      <Input disabled defaultValue="Disabled state" aria-label="Disabled" />
      <Input clearable defaultValue="Clearable active" aria-label="Clearable" />
      <Input type="password" defaultValue="Password123" aria-label="Password" />
    </div>
  ),
};
