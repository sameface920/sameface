"use client";

import React, { useState, useEffect } from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import SfThemeScope from "@/components/sf/SfThemeScope";
import { getComponentStories } from "@/components/sf-ui/storiesRegistry";
import styles from "./Harness.module.css";

interface HarnessClientProps {
  component: string;
  initialTheme?: "light" | "dark" | "system";
  initialDir?: "ltr" | "rtl";
  initialMotion?: boolean;
  initialForcedColors?: boolean;
  targetStory?: string;
}

export default function HarnessClient({
  component,
  initialTheme = "light",
  initialDir = "ltr",
  initialMotion = false,
  initialForcedColors = false,
  targetStory,
}: HarnessClientProps) {
  const [theme, setTheme] = useState<"light" | "dark" | "system">(initialTheme);
  const [direction, setDirection] = useState<"ltr" | "rtl">(initialDir);
  const [reducedMotion, setReducedMotion] = useState(initialMotion);
  const [forcedColors, setForcedColors] = useState(initialForcedColors);
  const [activeStory, setActiveStory] = useState<string | undefined>(targetStory);

  const storyData = getComponentStories(component);

  if (!storyData) {
    return <div className={styles.error}>Component &quot;{component}&quot; not found in story registry.</div>;
  }

  const { meta, stories } = storyData;
  const storyKeys = Object.keys(stories);
  const visibleStoryKeys = activeStory && stories[activeStory] ? [activeStory] : storyKeys;

  return (
    <div
      className={styles.workbenchRoot}
      data-sf-motion={reducedMotion ? "reduced" : "normal"}
      data-sf-forced-colors={forcedColors ? "active" : "none"}
    >
      <header className={styles.toolbar}>
        <div className={styles.brand}>
          <span className={styles.badge}>DEV ONLY</span>
          <h1 className={styles.title}>
            Sameface Workbench: <span className={styles.componentName}>{meta.title || component}</span>
          </h1>
        </div>

        <div className={styles.controls} role="toolbar" aria-label="Component Workbench Controls">
          <label className={styles.controlLabel}>
            Theme:
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as any)}
              className={styles.select}
              aria-label="Select color theme"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </label>

          <label className={styles.controlLabel}>
            Direction:
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value as any)}
              className={styles.select}
              aria-label="Select text direction"
            >
              <option value="ltr">LTR</option>
              <option value="rtl">RTL</option>
            </select>
          </label>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
            />
            Reduced Motion
          </label>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={forcedColors}
              onChange={(e) => setForcedColors(e.target.checked)}
            />
            Forced Colors
          </label>

          <label className={styles.controlLabel}>
            Story:
            <select
              value={activeStory || "all"}
              onChange={(e) => setActiveStory(e.target.value === "all" ? undefined : e.target.value)}
              className={styles.select}
              aria-label="Filter specific story"
            >
              <option value="all">All Stories ({storyKeys.length})</option>
              {storyKeys.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
        </div>
      </header>

      <main className={styles.canvasContainer}>
        <DirectionProvider dir={direction}>
          <SfThemeScope initialTheme={theme} key={theme}>
            <div className={styles.scopeWrapper} dir={direction}>
              {visibleStoryKeys.map((key) => {
                const story = stories[key];
                return (
                  <section
                    key={key}
                    id={`story-${key.toLowerCase()}`}
                    data-testid={`story-${key}`}
                    className={styles.storyCard}
                  >
                    <div className={styles.storyHeader}>
                      <h2 className={styles.storyTitle}>{key}</h2>
                      <span className={styles.storyMeta}>CSF StoryObj</span>
                    </div>
                    <div className={styles.storyRenderArea}>
                      {story.render ? story.render(story.args) : null}
                    </div>
                  </section>
                );
              })}
            </div>
          </SfThemeScope>
        </DirectionProvider>
      </main>
    </div>
  );
}
