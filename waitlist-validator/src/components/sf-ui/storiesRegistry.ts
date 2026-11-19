"use client";

import type { StoryObj, Meta } from "./types/stories";
import * as ButtonStories from "./button/Button.stories";
import * as InputStories from "./input/Input.stories";
import * as SelectStories from "./select/Select.stories";
import * as DialogStories from "./dialog/Dialog.stories";
import * as ToastStories from "./toast/Toast.stories";
import * as TabsStories from "./tabs/Tabs.stories";
import * as SkeletonStories from "./skeleton/Skeleton.stories";
import * as FormFieldStories from "./form/FormField.stories";

export interface ComponentStoryModule {
  default: Meta;
  [key: string]: StoryObj | Meta | any;
}

export const STORIES_REGISTRY: Record<string, ComponentStoryModule> = {
  button: ButtonStories as any,
  input: InputStories as any,
  select: SelectStories as any,
  dialog: DialogStories as any,
  toast: ToastStories as any,
  tabs: TabsStories as any,
  skeleton: SkeletonStories as any,
  "form-field": FormFieldStories as any,
};

export const AVAILABLE_COMPONENTS = Object.keys(STORIES_REGISTRY);

export function getComponentStories(componentName: string): {
  meta: Meta;
  stories: Record<string, StoryObj>;
} | null {
  const mod = STORIES_REGISTRY[componentName.toLowerCase()];
  if (!mod) return null;

  const { default: meta, ...rest } = mod;
  const stories: Record<string, StoryObj> = {};

  for (const [key, val] of Object.entries(rest)) {
    if (val && typeof val === "object" && typeof (val as StoryObj).render === "function") {
      stories[key] = val as StoryObj;
    }
  }

  return { meta, stories };
}
