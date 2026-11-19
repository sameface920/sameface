import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/setup-sf-ui.ts"],
    include: ["src/**/*.test.{ts,tsx}", "packages/**/*.test.{ts,tsx}", "tests/ssr/**/*.test.{ts,tsx}"],
    exclude: ["tests/design/**", "node_modules/**"],
  },
  resolve: {
    alias: {
      "@sameface/logger": path.resolve(__dirname, "./packages/logger/src/index.ts"),
      "@sameface/shared": path.resolve(__dirname, "./packages/shared/src/index.ts"),
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
