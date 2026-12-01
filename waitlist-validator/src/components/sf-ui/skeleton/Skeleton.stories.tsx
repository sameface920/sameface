"use client";

import React from "react";
import type { Meta, StoryObj } from "../types/stories";
import {
  Skeleton,
  SkeletonCircle,
  SkeletonText,
  SkeletonBlock,
  SkeletonGroup,
  SkeletonCard,
  SkeletonListRow,
  SkeletonTableRow,
} from "./Skeleton";
import type { SkeletonProps } from "./Skeleton";

const meta: Meta<SkeletonProps> = {
  title: "Components/sf-ui/Skeleton",
  component: Skeleton,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: "Server-safe Skeleton placeholder shapes with compositor-friendly shimmer animation and single polite loading announcement.",
      },
    },
  },
};

export default meta;

export const Default: StoryObj<SkeletonProps> = {
  render: () => <Skeleton style={{ width: "200px", height: "24px" }} />,
};

export const TextLines: StoryObj = {
  render: () => (
    <div style={{ maxWidth: "340px" }}>
      <SkeletonText lines={4} />
    </div>
  ),
};

export const CircleAvatar: StoryObj = {
  render: () => (
    <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
      <SkeletonCircle size="32px" />
      <SkeletonCircle size="48px" />
      <SkeletonCircle size="64px" />
    </div>
  ),
};

export const BlockWithDimensions: StoryObj = {
  render: () => <SkeletonBlock width="320px" height="180px" />,
};

export const GroupWithAnnouncement: StoryObj = {
  render: () => (
    <SkeletonGroup loadingLabel="Loading video model catalog">
      <SkeletonCircle size="48px" />
      <SkeletonText lines={2} />
    </SkeletonGroup>
  ),
};

export const CardComposition: StoryObj = {
  render: () => (
    <div style={{ maxWidth: "300px" }}>
      <SkeletonCard />
    </div>
  ),
};

export const ListRowComposition: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "400px" }}>
      <SkeletonListRow />
      <SkeletonListRow />
      <SkeletonListRow />
    </div>
  ),
};

export const TableRowComposition: StoryObj = {
  render: () => (
    <table style={{ width: "100%", maxWidth: "500px" }}>
      <tbody>
        <SkeletonTableRow />
        <SkeletonTableRow />
      </tbody>
    </table>
  ),
};

export const DelayedDisplay: StoryObj = {
  render: () => <Skeleton style={{ width: "220px", height: "32px" }} />,
};

export const RTL: StoryObj = {
  render: () => (
    <div dir="rtl" style={{ maxWidth: "320px" }}>
      <SkeletonCard />
    </div>
  ),
};

export const Dark: StoryObj = {
  render: () => (
    <div data-sf-theme="dark" style={{ padding: "16px", background: "var(--sf-bg-surface)", maxWidth: "340px" }}>
      <SkeletonCard />
    </div>
  ),
};

export const ForcedColors: StoryObj = {
  render: () => (
    <div style={{ forcedColorAdjust: "auto", maxWidth: "320px" }}>
      <SkeletonBlock width="100%" height="80px" />
    </div>
  ),
};

export const ReducedMotionStatic: StoryObj = {
  render: () => (
    <div data-sf-motion="reduced" style={{ maxWidth: "320px" }}>
      <SkeletonBlock width="100%" height="100px" />
    </div>
  ),
};

export const ReducedMotion = ReducedMotionStatic;


export const Controlled: StoryObj = {
  render: () => <Skeleton style={{ width: "160px", height: "20px" }} />,
};

export const Uncontrolled: StoryObj = {
  render: () => <Skeleton style={{ width: "160px", height: "20px" }} />,
};

export const AllStates: StoryObj = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "380px" }}>
      <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
        <SkeletonCircle size="40px" />
        <div style={{ flex: 1 }}>
          <SkeletonText lines={2} />
        </div>
      </div>
      <SkeletonBlock width="100%" height="120px" />
    </div>
  ),
};
