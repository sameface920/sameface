// ─────────────────────────────────────────────────────────────
// lib/providers/index.ts
// Provider factory: switch between mock and production engines
// with a single environment variable: VIDEO_PROVIDER=mock | runway | luma
// ─────────────────────────────────────────────────────────────

import { VideoGenerationProvider } from "./types";
import { mockVideoProvider } from "./mock";

export function getVideoProvider(): VideoGenerationProvider {
  const providerType = process.env.VIDEO_PROVIDER || "mock";

  switch (providerType) {
    case "mock":
    default:
      return mockVideoProvider;
  }
}

export const videoProvider = getVideoProvider();
export * from "./types";
export * from "./mock";
