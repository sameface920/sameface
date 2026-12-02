import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    exclude: ['tests/**/*.test-d.ts', 'tests/type-tests/**'],
    typecheck: {
      enabled: false,
      include: ['tests/**/*.test-d.ts'],
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: [
        'src/**/*.d.ts',
        'src/migrations/index.ts', // mechanism only, no logic yet
      ],
      thresholds: {
        lines: 95,
        branches: 95,
        functions: 95,
        statements: 95,
      },
      reporter: ['text', 'lcov', 'json-summary'],
    },
  },
  resolve: {
    conditions: ['import', 'default'],
  },
});
