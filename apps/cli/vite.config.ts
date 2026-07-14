/// <reference types="vitest/config" />
import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/main.ts'),
      formats: ['es'],
      fileName: 'main',
    },
    rollupOptions: {
      // Externalize everything except local files and workspace packages
      external: (id: string) =>
        !id.startsWith('.') && !id.startsWith('/') && !id.startsWith('@tmpl'),
    },
    target: 'node22',
    outDir: 'dist',
  },
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      exclude: ['node_modules/', '**/*.d.ts', '**/*.config.*', 'src/main.ts'],
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
    },
  },
});
