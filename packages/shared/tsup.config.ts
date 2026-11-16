import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'entities/index': 'src/entities/index.ts',
    'domain/index': 'src/domain/index.ts',
    'errors/index': 'src/errors/index.ts',
    'primitives/index': 'src/primitives/index.ts',
    'enums/index': 'src/enums/index.ts',
    limits: 'src/limits.ts',
    'meta/index': 'src/meta/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  treeshake: true,
  splitting: false,
  sourcemap: false,
  minify: false,
  target: 'es2022',
  outDir: 'dist',
  tsconfig: 'tsconfig.json',
  outExtension({ format }) {
    return {
      js: format === 'esm' ? '.mjs' : '.cjs',
    };
  },
  esbuildOptions(options) {
    options.conditions = ['import', 'default'];
  },
});
