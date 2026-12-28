---
name: add-library
description: Scaffold a new shared package in packages/. Wires path alias, ESLint scope, tsconfig, Vitest, and pnpm workspace linking.
argument-hint: 'Required: package name and type. Example: "analytics universal" or "firestore-client node-only"'
---

# Add Library

Creates a new package in `packages/<name>/` and wires it into the workspace.

## Package types

| Type           | Vitest env | Node built-ins     | Use for                                          |
| -------------- | ---------- | ------------------ | ------------------------------------------------ |
| `universal`    | `node`     | ❌ (ESLint blocks) | Types, schemas, pure utils — browser + Node safe |
| `node-only`    | `node`     | ✅ allowed         | Server utilities, DB clients, file I/O           |
| `browser-only` | `jsdom`    | ❌ (ESLint blocks) | React component libraries, DOM utilities         |

## Steps

### 1. Gather inputs

Ask if not provided:

- Package name (kebab-case, becomes `@tmpl/<name>`)
- Package type: `universal`, `node-only`, or `browser-only`
- Does it need Zod? (default: no, unless it's a types/schema package)

### 2. Create directory structure

```bash
mkdir -p packages/<name>/src/lib
```

### 3. Write `packages/<name>/package.json`

```json
{
  "name": "@tmpl/<name>",
  "version": "0.0.1",
  "type": "module",
  "exports": { ".": "./src/index.ts" },
  "scripts": {
    "build": "vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "@vitest/coverage-v8": "^4.1.10",
    "vite": "^8.1.4",
    "vitest": "^4.1.10"
  }
}
```

Add `"zod": "^4.4.3"` to `dependencies` if Zod requested.
Add `"@types/node": "^24.13.3"` to `devDependencies` if `node-only` (match the root `engines.node` major).

### 4. Write `packages/<name>/tsconfig.json`

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "lib": ["ESNext"],
    "types": [], // Add "node" if node-only
    "outDir": "dist",
    "declaration": true,
    "declarationDir": "dist"
  },
  "include": ["src"]
}
```

For `node-only`: set `"types": ["node"]`.
For `browser-only`: add `"lib": ["DOM", "DOM.Iterable", "ESNext"]`.

### 5. Write `packages/<name>/vite.config.ts`

```ts
/// <reference types="vitest/config" />
import { resolve } from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: { external: ['zod'] }, // list peer deps
    outDir: 'dist',
  },
  test: {
    globals: true,
    environment: 'node', // or 'jsdom' for browser-only
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['**/*.test.{ts,tsx}'],
      thresholds: { statements: 70, branches: 70, functions: 70, lines: 70 },
    },
  },
});
```

### 6. Write stub source files

`packages/<name>/src/index.ts`:

```ts
export * from './lib/<name>';
```

`packages/<name>/src/lib/<name>.ts` — minimal typed stub with one exported function + test.

### 7. Add path alias to `tsconfig.base.json`

Open `tsconfig.base.json` and add to `compilerOptions.paths`:

```json
"@tmpl/<name>": ["./packages/<name>/src/index.ts"],
"@tmpl/<name>/*": ["./packages/<name>/src/*"]
```

### 8. Update ESLint (node-only packages only)

For `node-only` packages, add an override to `eslint.config.cjs` that **allows** Node imports
in `packages/<name>/**` by adding this **after** the shared `no-restricted-imports` block (the last match wins, so an
earlier entry has no effect):

```js
{ files: ['packages/<name>/**/*.ts'], rules: { 'no-restricted-imports': 'off' } }
```

### 9. Install and link

```bash
pnpm install
```

pnpm will automatically link the new package because it matches `packages/*` in
`pnpm-workspace.yaml`. Any app that declares `"@tmpl/<name>": "workspace:*"` in its
`package.json` can now import it.

### 10. Write `packages/<name>/AGENTS.md`

```markdown
# AGENTS.md — @tmpl/<name>

Type: <type> | Vitest env: <env> | Node built-ins: <yes/no>

## Rules

- <list key invariants, what callers can rely on>
- <list what this package must never do — e.g. "never import Node built-ins">

## Commands

- `pnpm --filter <name> test` — run tests
- `pnpm --filter <name> build` — build to dist/
- `pnpm --filter <name> typecheck` — type-check
```

## Done Criteria

- [ ] `packages/<name>/` directory created with all files
- [ ] Path alias added to `tsconfig.base.json`
- [ ] `pnpm install` succeeds
- [ ] `pnpm --filter <name> typecheck` passes
- [ ] `pnpm --filter <name> test` passes
- [ ] For `universal` packages: `eslint packages/<name>/src` passes (no Node built-in errors)
