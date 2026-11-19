import React from "react";
import { Button, IconButton, ButtonGroup } from "../../src/components/sf-ui/button";
import { SkeletonBlock } from "../../src/components/sf-ui/skeleton";

// ── Type Test 1: IconButton requires accessible name ──
// @ts-expect-error - IconButton requires aria-label or aria-labelledby
export const invalidIconButton1 = <IconButton icon={<span>⚙</span>} />;

// Valid IconButton forms
export const validIconButton1 = <IconButton aria-label="Settings" icon={<span>⚙</span>} />;
export const validIconButton2 = <IconButton aria-labelledby="settings-label" icon={<span>⚙</span>} />;

// ── Type Test 2: ButtonGroup requires label ──
// @ts-expect-error - ButtonGroup requires label prop
export const invalidButtonGroup = <ButtonGroup><Button>A</Button></ButtonGroup>;

export const validButtonGroup = <ButtonGroup label="Group actions"><Button>A</Button></ButtonGroup>;

// ── Type Test 3: SkeletonBlock requires dimensions or aspectRatio ──
// @ts-expect-error - SkeletonBlock requires aspectRatio OR both width and height
export const invalidSkeletonBlock = <SkeletonBlock />;

export const validSkeletonBlock1 = <SkeletonBlock aspectRatio="16 / 9" />;
export const validSkeletonBlock2 = <SkeletonBlock width={100} height={40} />;
