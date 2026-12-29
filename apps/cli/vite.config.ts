/// <reference types="vitest/config" />
import { readFileSync } from 'fs';
import { builtinModules } from 'module';
import { resolve } from 'path';
import { defineConfig } from 'vite';

// Only Node built-ins and this package's own published dependencies resolve from dist/
// at runtime. Everything else must be bundled: workspace packages, and whatever they
// depend on (e.g. zod via shared-types).
const { dependencies } = JSON.parse(
  readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf8'),
) as { dependencies: Record<string, string> };

const runtimeModules = [
  ...builtinModules,
  ...Object.keys(dependencies).filter(
    (name) => !dependencies[name].startsWith('workspace:'),
  ),
];

const isExternal = (id: string): boolean =>
  id.startsWith('node:') ||
  runtimeModules.some((name) => id === name || id.startsWith(`${name}/`));

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/main.ts'),
      formats: ['es'],
      fileName: 'main',
    },
    rolldownOptions: { external: isExternal },
    target: 'node26',
    outDir: 'dist',
  },
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: ['**/*.d.ts', '**/*.test.ts', 'src/main.ts'],
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
    },
  },
});
