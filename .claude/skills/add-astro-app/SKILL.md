---
name: add-astro-app
description: Scaffold an Astro 5 site in apps/<name>/ with React islands, Tailwind CSS 4, Vitest, and a paired Playwright e2e project in apps/<name>-e2e/.
argument-hint: 'Required: app name. Example: "marketing-site" or "docs"'
---

# Add Astro App

Creates `apps/<name>/` (Astro 5 + React 19 + Tailwind CSS 4) and `apps/<name>-e2e/`
(Playwright) as a matched pair.

## Steps

### 1. Scaffold the Astro project

From the repo root:
```bash
pnpm create astro@latest apps/<name> -- --template minimal --typescript strict --no-install --no-git
```

Then update the generated tsconfig to extend the base:
```json
// apps/<name>/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "strictNullChecks": true,
    "allowJs": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": [".astro/types.d.ts", "**/*"],
  "exclude": ["dist", "node_modules"]
}
```

### 2. Install integrations

```bash
pnpm --filter <name> add astro @astrojs/react @astrojs/tailwind @astrojs/sitemap react react-dom tailwindcss
pnpm --filter <name> add -D @types/react @types/react-dom vitest @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom jsdom prettier prettier-plugin-astro
```

### 3. Update `astro.config.mjs`

```js
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://example.com',  // update
  integrations: [
    react(),
    tailwind({ applyBaseStyles: false }),
    sitemap(),
  ],
});
```

### 4. Create `apps/<name>/vitest.config.ts`

```ts
/// <reference types="vitest/config" />
import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      thresholds: { statements: 70, branches: 70, functions: 70, lines: 70 },
    },
  },
});
```

Add `src/test/setup.ts`:
```ts
import '@testing-library/jest-dom';
```

Add to `package.json` scripts:
```json
"test": "vitest run",
"test:watch": "vitest",
"test:coverage": "vitest run --coverage",
"typecheck": "astro check"
```

### 5. Create `apps/<name>/src/index.css`

```css
@import "tailwindcss";
```

Import in `src/layouts/Base.astro`.

### 6. Create the e2e project `apps/<name>-e2e/`

```bash
mkdir -p apps/<name>-e2e/src
```

`apps/<name>-e2e/package.json`:
```json
{
  "name": "<name>-e2e",
  "private": true,
  "scripts": {
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui"
  },
  "devDependencies": { "@playwright/test": "^1.50.0" }
}
```

`apps/<name>-e2e/playwright.config.ts`:
```ts
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:4321';

export default defineConfig({
  testDir: './src',
  retries: process.env.CI ? 2 : 0,
  use: { baseURL, trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm --filter <name> dev',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
```

Add `apps/<name>-e2e/src/homepage.spec.ts` with a heading-visibility test.

### 7. Add Astro-specific AGENTS.md

Create `apps/<name>/AGENTS.md` covering:
- Astro-first decision tree (HTML/CSS → `.astro`; interactivity → React + `client:*`)
- Content Collections schema location
- No browser APIs in `.astro` frontmatter
- `<Image />` from `astro:assets` for all images
- Tailwind CSS 4: `@import "tailwindcss"` only

### 8. Run install and verify

```bash
pnpm install
pnpm --filter <name> typecheck
pnpm --filter <name> test
pnpm --filter <name> build
```

## Done Criteria

- [ ] `apps/<name>/` builds without errors (`astro check` + `astro build`)
- [ ] `apps/<name>-e2e/` Playwright config points at correct port
- [ ] `pnpm --filter <name> test` passes
- [ ] `pnpm --filter <name>-e2e e2e` can reach the dev server
