---
name: add-astro-app
description: Scaffold an Astro site in apps/<name>/ with React islands, Tailwind CSS 4, Vitest, and a paired Playwright e2e project in apps/<name>-e2e/.
argument-hint: 'Required: app name. Example: "marketing-site" or "docs"'
---

# Add Astro App

Creates `apps/<name>/` (Astro + React 19 + Tailwind CSS 4) and `apps/<name>-e2e/`
(Playwright) as a matched pair. Last tested end to end with Astro 7.5.

Tailwind 4 is wired through `@tailwindcss/vite`. Do not install `@astrojs/tailwind`: it is
deprecated and only supports Tailwind 3.

## Steps

### 1. Write the project files

`apps/<name>/package.json` (dependencies are added in step 2):

```json
{
  "name": "<name>",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "typecheck": "astro check"
  }
}
```

`apps/<name>/astro.config.mjs`:

```js
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://example.com', // update
  integrations: [react(), sitemap()],
  vite: { plugins: [tailwindcss()] },
});
```

`apps/<name>/tsconfig.json`:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "lib": ["DOM", "DOM.Iterable", "ESNext"],
    "jsx": "react-jsx",
    "noEmit": true,
    "types": ["vitest/globals"]
  },
  "include": [".astro/types.d.ts", "src"]
}
```

`apps/<name>/vitest.config.ts`:

```ts
/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/', '**/*.d.ts', '**/*.test.{ts,tsx}'],
      thresholds: { statements: 70, branches: 70, functions: 70, lines: 70 },
    },
  },
});
```

`apps/<name>/src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

`apps/<name>/src/index.css`:

```css
@import 'tailwindcss';
```

`apps/<name>/src/layouts/Base.astro`:

```astro
---
import '../index.css';

interface Props {
  title: string;
}

const { title } = Astro.props;
---

<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{title}</title>
  </head>
  <body>
    <slot />
  </body>
</html>
```

Then add:

- `src/pages/index.astro` — wraps an `<h1>` in `Base`
- `src/components/<Island>.tsx` — one small interactive React component, rendered from the
  page with `client:load`, plus a colocated `<Island>.test.tsx`. The coverage gate needs at
  least one tested component.

### 2. Install dependencies

Let pnpm resolve current versions, except for the pinned ranges: TypeScript has a
ceiling (ADR 0002), Vitest must match the other packages, and jest-dom must match Vitest.

```bash
pnpm --filter <name> add astro @astrojs/react @astrojs/sitemap react react-dom
pnpm --filter <name> add -D @astrojs/check typescript@^6.0.3 tailwindcss @tailwindcss/vite \
  @types/react @types/react-dom vitest@^5.1.2 @vitest/coverage-v8@^5.1.2 jsdom \
  @testing-library/react @testing-library/user-event @testing-library/jest-dom@^8.0.0
```

### 3. Create the e2e project `apps/<name>-e2e/`

Copy `package.json`, `tsconfig.json` and `playwright.config.ts` from `apps/web-e2e/`, then:

- `package.json` — set `name` to `<name>-e2e`
- `playwright.config.ts` — keep the per-worktree port and set `webServer.command` to
  `pnpm --filter <name> dev --ignore-lock --host 127.0.0.1 --port ${port}`

`--ignore-lock` matters: when Astro detects an AI agent it moves `astro dev` to the
background, and Playwright then fails with "webServer exited early".

Add `src/homepage.spec.ts` that checks the heading is visible and that the React island
responds to a click (this proves hydration works).

### 4. Wire into the workspace

- `.gitignore` and `.prettierignore` — add `.astro/`
- `eslint.config.cjs` — add `'**/.astro/'` to `ignores`
- `.github/workflows/ci.yml` — add `pnpm --filter <name>-e2e e2e` to the `e2e` job

### 5. Add `apps/<name>/AGENTS.md`

Also add a `CLAUDE.md` beside it containing only `@AGENTS.md`.

- Astro first: HTML/CSS in `.astro`; React with `client:*` only for interactivity
- No browser APIs in `.astro` frontmatter
- `<Image />` from `astro:assets` for all images
- Content Collections schema location, if used

### 6. Verify

```bash
pnpm install
pnpm verify
pnpm --filter <name>-e2e e2e
```

If `astro check` fails with `Cannot find package '@emnapi/core'`, the incremental install
missed a package that is in the lockfile. Delete the root and workspace `node_modules`
directories and run `pnpm install` again.

## Done Criteria

- [ ] `pnpm verify` passes, and its build step includes the new app
- [ ] `pnpm --filter <name>-e2e e2e` passes
- [ ] Tailwind classes appear in the built CSS under `apps/<name>/dist/`
