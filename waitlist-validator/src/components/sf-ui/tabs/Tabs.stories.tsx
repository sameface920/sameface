"use client";

import React, { useState } from "react";
import type { Meta, StoryObj } from "../types/stories";
import { Tabs, TabsList, TabsTrigger, TabsContent, useTabsSearchParam } from "./Tabs";
import type { TabsProps } from "./Tabs";

const meta: Meta<TabsProps> = {
  title: "Components/sf-ui/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Radix-based Tabs primitive supporting underline and pill variants, roving tabindex, and URL syncing.",
      },
    },
  },
};

export default meta;

export const Default: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="generation">
      <TabsList aria-label="Studio features">
        <TabsTrigger value="generation">Face Sync</TabsTrigger>
        <TabsTrigger value="voice">Voice Cloner</TabsTrigger>
        <TabsTrigger value="export">Export 4K</TabsTrigger>
      </TabsList>
      <TabsContent value="generation">Consistent cartoon face animation controls.</TabsContent>
      <TabsContent value="voice">Multilingual speech synthesizer presets.</TabsContent>
      <TabsContent value="export">Ultra-HD render queue settings.</TabsContent>
    </Tabs>
  ),
};

export const UnderlineVariant: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="overview" variant="underline">
      <TabsList aria-label="Project tabs">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="assets">Assets</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Project overview metrics.</TabsContent>
      <TabsContent value="assets">Character image datasets.</TabsContent>
      <TabsContent value="activity">Recent rendering logs.</TabsContent>
    </Tabs>
  ),
};

export const PillVariant: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="drafts" variant="pill">
      <TabsList aria-label="Draft filters">
        <TabsTrigger value="drafts">Drafts</TabsTrigger>
        <TabsTrigger value="published">Published</TabsTrigger>
        <TabsTrigger value="archived">Archived</TabsTrigger>
      </TabsList>
      <TabsContent value="drafts">Unpublished character animations.</TabsContent>
      <TabsContent value="published">Live studio clips.</TabsContent>
      <TabsContent value="archived">Old deprecated models.</TabsContent>
    </Tabs>
  ),
};

export const SizeSm: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="tab1" size="sm" variant="pill">
      <TabsList aria-label="Small tabs">
        <TabsTrigger value="tab1">Small 1</TabsTrigger>
        <TabsTrigger value="tab2">Small 2</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">Small panel 1</TabsContent>
      <TabsContent value="tab2">Small panel 2</TabsContent>
    </Tabs>
  ),
};

export const SizeMd: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="tab1" size="md" variant="pill">
      <TabsList aria-label="Medium tabs">
        <TabsTrigger value="tab1">Medium 1</TabsTrigger>
        <TabsTrigger value="tab2">Medium 2</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">Medium panel 1</TabsContent>
      <TabsContent value="tab2">Medium panel 2</TabsContent>
    </Tabs>
  ),
};

export const SizeLg: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="tab1" size="lg" variant="pill">
      <TabsList aria-label="Large tabs">
        <TabsTrigger value="tab1">Large 1</TabsTrigger>
        <TabsTrigger value="tab2">Large 2</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">Large panel 1</TabsContent>
      <TabsContent value="tab2">Large panel 2</TabsContent>
    </Tabs>
  ),
};

export const Vertical: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="profile" orientation="vertical" variant="pill">
      <TabsList aria-label="Account settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="billing">Billing</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">User avatar and name.</TabsContent>
      <TabsContent value="billing">Subscription plan invoices.</TabsContent>
      <TabsContent value="security">Two-factor credentials.</TabsContent>
    </Tabs>
  ),
};

export const ManualActivation: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="tab1" activationMode="manual">
      <TabsList aria-label="Manual tabs">
        <TabsTrigger value="tab1">Tab 1</TabsTrigger>
        <TabsTrigger value="tab2">Tab 2</TabsTrigger>
      </TabsList>
      <TabsContent value="tab1">Press Space or Enter to activate.</TabsContent>
      <TabsContent value="tab2">Second manual panel.</TabsContent>
    </Tabs>
  ),
};

export const OverflowWithManyTabs: StoryObj<TabsProps> = {
  render: () => (
    <div style={{ maxWidth: "420px" }}>
      <Tabs defaultValue="tab-1">
        <TabsList aria-label="Overflowing tab collection">
          {Array.from({ length: 12 }, (_, i) => (
            <TabsTrigger key={i} value={`tab-${i + 1}`}>
              Feature #{i + 1}
            </TabsTrigger>
          ))}
        </TabsList>
        {Array.from({ length: 12 }, (_, i) => (
          <TabsContent key={i} value={`tab-${i + 1}`}>
            Detailed panel content for Feature #{i + 1}.
          </TabsContent>
        ))}
      </Tabs>
    </div>
  ),
};

export const UrlSyncedVariant: StoryObj = {
  render: () => {
    // Demonstration of useTabsSearchParam sync
    return (
      <Tabs defaultValue="sync-1">
        <TabsList aria-label="URL Synced Tabs">
          <TabsTrigger value="sync-1">Panel A</TabsTrigger>
          <TabsTrigger value="sync-2">Panel B</TabsTrigger>
        </TabsList>
        <TabsContent value="sync-1">Active tab can be read/written to search params.</TabsContent>
        <TabsContent value="sync-2">Back button preserves active tab.</TabsContent>
      </Tabs>
    );
  },
};

export const RTL: StoryObj<TabsProps> = {
  render: () => (
    <div dir="rtl">
      <Tabs defaultValue="tab1">
        <TabsList aria-label="علامات تبويب عربية">
          <TabsTrigger value="tab1">الرئيسية</TabsTrigger>
          <TabsTrigger value="tab2">الإعدادات</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">محتوى الواجهة الرئيسية</TabsContent>
        <TabsContent value="tab2">محتوى الإعدادات</TabsContent>
      </Tabs>
    </div>
  ),
};

export const Dark: StoryObj<TabsProps> = {
  render: () => (
    <div data-sf-theme="dark" style={{ padding: "16px", background: "var(--sf-bg-surface)" }}>
      <Tabs defaultValue="dark1" variant="pill">
        <TabsList aria-label="Dark tabs">
          <TabsTrigger value="dark1">Dark 1</TabsTrigger>
          <TabsTrigger value="dark2">Dark 2</TabsTrigger>
        </TabsList>
        <TabsContent value="dark1">Dark surface content</TabsContent>
        <TabsContent value="dark2">Second dark tab</TabsContent>
      </Tabs>
    </div>
  ),
};

export const ForcedColors: StoryObj<TabsProps> = {
  render: () => (
    <div style={{ forcedColorAdjust: "auto" }}>
      <Tabs defaultValue="hc1">
        <TabsList aria-label="High contrast tabs">
          <TabsTrigger value="hc1">High Contrast</TabsTrigger>
          <TabsTrigger value="hc2">System Borders</TabsTrigger>
        </TabsList>
        <TabsContent value="hc1">System highlight borders applied</TabsContent>
      </Tabs>
    </div>
  ),
};

export const ReducedMotion: StoryObj<TabsProps> = {
  render: () => (
    <div data-sf-motion="reduced">
      <Tabs defaultValue="rm1">
        <TabsList aria-label="Reduced motion tabs">
          <TabsTrigger value="rm1">Instant Tab</TabsTrigger>
        </TabsList>
        <TabsContent value="rm1">Transitions instantaneous</TabsContent>
      </Tabs>
    </div>
  ),
};

export const Controlled: StoryObj<TabsProps> = {
  render: () => {
    const [tab, setTab] = useState("a");
    return (
      <div>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList aria-label="Controlled tabs">
            <TabsTrigger value="a">A</TabsTrigger>
            <TabsTrigger value="b">B</TabsTrigger>
          </TabsList>
          <TabsContent value="a">Panel A</TabsContent>
          <TabsContent value="b">Panel B</TabsContent>
        </Tabs>
      </div>
    );
  },
};

export const Uncontrolled: StoryObj<TabsProps> = {
  render: () => (
    <Tabs defaultValue="unc-1">
      <TabsList aria-label="Uncontrolled">
        <TabsTrigger value="unc-1">Uncontrolled 1</TabsTrigger>
      </TabsList>
      <TabsContent value="unc-1">Active by default</TabsContent>
    </Tabs>
  ),
};

export const AllStates: StoryObj<TabsProps> = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <Tabs defaultValue="u1" variant="underline">
        <TabsList aria-label="Underline states">
          <TabsTrigger value="u1">Underline Active</TabsTrigger>
          <TabsTrigger value="u2">Underline Inactive</TabsTrigger>
          <TabsTrigger value="u3" disabled>Underline Disabled</TabsTrigger>
        </TabsList>
        <TabsContent value="u1">Underline content</TabsContent>
      </Tabs>

      <Tabs defaultValue="p1" variant="pill">
        <TabsList aria-label="Pill states">
          <TabsTrigger value="p1">Pill Active</TabsTrigger>
          <TabsTrigger value="p2">Pill Inactive</TabsTrigger>
          <TabsTrigger value="p3" disabled>Pill Disabled</TabsTrigger>
        </TabsList>
        <TabsContent value="p1">Pill content</TabsContent>
      </Tabs>
    </div>
  ),
};
