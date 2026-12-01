"use client";

import React from "react";
import type { Meta, StoryObj } from "../types/stories";
import { FormField, FormLabel, FormDescription, FormErrorMessage } from "./FormField";
import { Input } from "../input";

const meta: Meta = {
  title: "Components/sf-ui/FormField",
  component: FormField,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Accessible FormField wrapper that coordinates label, description, and live error announcements via aria-describedby.",
      },
    },
  },
};

export default meta;

export const Default: StoryObj = {
  render: () => (
    <div style={{ maxWidth: "340px" }}>
      <FormField id="username">
        <FormLabel>Username</FormLabel>
        <Input placeholder="Enter username" />
        <FormDescription>Your unique studio avatar handle.</FormDescription>
      </FormField>
    </div>
  ),
};

export const RequiredField: StoryObj = {
  render: () => (
    <div style={{ maxWidth: "340px" }}>
      <FormField id="email" required>
        <FormLabel>Email Address</FormLabel>
        <Input type="email" placeholder="you@company.com" />
      </FormField>
    </div>
  ),
};

export const InvalidWithError: StoryObj = {
  render: () => (
    <div style={{ maxWidth: "340px" }}>
      <FormField id="api-key" required invalid>
        <FormLabel>API Key</FormLabel>
        <Input defaultValue="invalid_key" />
        <FormErrorMessage>The provided API key has expired or lacks rendering permissions.</FormErrorMessage>
      </FormField>
    </div>
  ),
};

export const RTL: StoryObj = {
  render: () => (
    <div dir="rtl" style={{ maxWidth: "340px" }}>
      <FormField id="ar-name" required>
        <FormLabel>الاسم الكامل</FormLabel>
        <Input placeholder="أدخل اسمك" />
        <FormDescription>سيظهر هذا الاسم في بطاقة الإنتاج.</FormDescription>
      </FormField>
    </div>
  ),
};

export const Dark: StoryObj = {
  render: () => (
    <div data-sf-theme="dark" style={{ padding: "16px", background: "var(--sf-bg-surface)", maxWidth: "340px" }}>
      <FormField id="dark-input">
        <FormLabel>Dark Theme Label</FormLabel>
        <Input placeholder="Dark theme input" />
        <FormDescription>Tokens automatically adapt.</FormDescription>
      </FormField>
    </div>
  ),
};

export const ForcedColors: StoryObj = {
  render: () => (
    <div style={{ forcedColorAdjust: "auto", maxWidth: "340px" }}>
      <FormField id="hc-input">
        <FormLabel>System High Contrast Label</FormLabel>
        <Input defaultValue="High contrast value" />
      </FormField>
    </div>
  ),
};

export const ReducedMotion: StoryObj = {
  render: () => (
    <div data-sf-motion="reduced" style={{ maxWidth: "340px" }}>
      <FormField id="rm-input">
        <FormLabel>Reduced Motion</FormLabel>
        <Input placeholder="No animations" />
      </FormField>
    </div>
  ),
};

export const Controlled: StoryObj = {
  render: () => (
    <div style={{ maxWidth: "340px" }}>
      <FormField id="c-input">
        <FormLabel>Controlled</FormLabel>
        <Input defaultValue="Controlled field" />
      </FormField>
    </div>
  ),
};

export const Uncontrolled: StoryObj = {
  render: () => (
    <div style={{ maxWidth: "340px" }}>
      <FormField id="u-input">
        <FormLabel>Uncontrolled</FormLabel>
        <Input defaultValue="Uncontrolled field" />
      </FormField>
    </div>
  ),
};

export const AllStates: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "360px" }}>
      <FormField id="f1">
        <FormLabel>Default State</FormLabel>
        <Input placeholder="Normal input" />
        <FormDescription>Helper description text.</FormDescription>
      </FormField>

      <FormField id="f2" required invalid>
        <FormLabel>Error State</FormLabel>
        <Input defaultValue="Bad value" />
        <FormErrorMessage>This field is required and must be valid.</FormErrorMessage>
      </FormField>
    </div>
  ),
};
