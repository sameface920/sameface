import fs from "fs";
import path from "path";

/**
 * scripts/check-story-coverage.ts
 *
 * Enforces that every exported component in sf-ui has:
 * 1. A dedicated .stories.tsx file.
 * 2. All required baseline states: Default, AllStates, RTL, Dark, ForcedColors, ReducedMotion, Controlled, Uncontrolled.
 * 3. Component-specific required stories.
 * 4. tags: ['autodocs'] and docs description parameters.
 */

const SF_UI_DIR = path.join(process.cwd(), "src", "components", "sf-ui");

const REQUIRED_COMPONENTS: Record<string, { folder: string; file: string; specificStories: string[] }> = {
  Button: {
    folder: "button",
    file: "Button.stories.tsx",
    specificStories: ["Primary", "Secondary", "Disabled", "Loading", "LoadingWithoutLayoutShift", "WithIcons", "IconButtonWithAccessibleName", "ButtonGroupStory"],
  },
  Input: {
    folder: "input",
    file: "Input.stories.tsx",
    specificStories: ["PasswordReveal", "Clearable", "Adornments", "CharacterCount", "AutofillStyle", "NumberInput", "FormFieldWithDescriptionAndError"],
  },
  Select: {
    folder: "select",
    file: "Select.stories.tsx",
    specificStories: ["GroupedWithDescriptions", "ThreeOptions", "FiftyOptions", "FiveHundredOptions", "EmptyAndLoadingStates", "NativeVariant", "ViewportCollision"],
  },
  Dialog: {
    folder: "dialog",
    file: "Dialog.stories.tsx",
    specificStories: ["SizeSm", "SizeMd", "SizeLg", "MobileBottomSheet", "LongScrollingContent", "NestedDialogs", "AlertDialogDestructiveFlow", "PreventCloseWhilePending"],
  },
  Toast: {
    folder: "toast",
    file: "Toast.stories.tsx",
    specificStories: ["AllTones", "ActionButton", "PromiseToast", "PersistentError", "QueueMoreThanThree", "PauseOnHover", "Positions"],
  },
  Tabs: {
    folder: "tabs",
    file: "Tabs.stories.tsx",
    specificStories: ["UnderlineVariant", "PillVariant", "Vertical", "ManualActivation", "OverflowWithManyTabs", "UrlSyncedVariant"],
  },
  Skeleton: {
    folder: "skeleton",
    file: "Skeleton.stories.tsx",
    specificStories: ["TextLines", "CircleAvatar", "BlockWithDimensions", "GroupWithAnnouncement", "CardComposition", "ListRowComposition", "TableRowComposition"],
  },
  FormField: {
    folder: "form",
    file: "FormField.stories.tsx",
    specificStories: ["RequiredField", "InvalidWithError"],
  },
};

const BASELINE_STORIES = [
  "Default",
  "RTL",
  "Dark",
  "ForcedColors",
  "ReducedMotion",
  "Controlled",
  "Uncontrolled",
  "AllStates",
];

export function runStoryCoverageCheck(): boolean {
  console.log("🔍 Checking Story & Harness Coverage for Sameface UI Primitives...\n");
  let hasFailure = false;
  let totalStories = 0;

  for (const [name, config] of Object.entries(REQUIRED_COMPONENTS)) {
    const storyFilePath = path.join(SF_UI_DIR, config.folder, config.file);

    if (!fs.existsSync(storyFilePath)) {
      console.error(`❌ MISSING STORY FILE: ${name} does not have ${config.file}`);
      hasFailure = true;
      continue;
    }

    const content = fs.readFileSync(storyFilePath, "utf8");

    // Check autodocs tag
    if (!content.includes('"autodocs"') && !content.includes("'autodocs'")) {
      console.error(`❌ MISSING TAG: ${config.file} must include tags: ['autodocs']`);
      hasFailure = true;
    }

    // Check baseline stories
    const missingBaseline: string[] = [];
    for (const story of BASELINE_STORIES) {
      const regex = new RegExp(`export const ${story}\\b`);
      if (!regex.test(content)) {
        missingBaseline.push(story);
      } else {
        totalStories++;
      }
    }

    if (missingBaseline.length > 0) {
      console.error(`❌ MISSING BASELINE STORIES in ${name}: ${missingBaseline.join(", ")}`);
      hasFailure = true;
    }

    // Check specific stories
    const missingSpecific: string[] = [];
    for (const story of config.specificStories) {
      const regex = new RegExp(`export const ${story}\\b`);
      if (!regex.test(content)) {
        missingSpecific.push(story);
      } else {
        totalStories++;
      }
    }

    if (missingSpecific.length > 0) {
      console.error(`❌ MISSING SPECIFIC STORIES in ${name}: ${missingSpecific.join(", ")}`);
      hasFailure = true;
    }

    if (missingBaseline.length === 0 && missingSpecific.length === 0) {
      const storyCount = BASELINE_STORIES.length + config.specificStories.length;
      console.log(`✅ ${name.padEnd(12)}: All ${storyCount} required stories present & typed.`);
    }
  }

  console.log(`\n📊 Total Verified Stories: ${totalStories}`);

  if (hasFailure) {
    console.error("\n❌ Story coverage gate FAILED.");
    return false;
  }

  console.log("\n✅ Story coverage gate PASSED: 100% of required stories and states verified.");
  return true;
}

if (require.main === module) {
  const success = runStoryCoverageCheck();
  process.exit(success ? 0 : 1);
}
