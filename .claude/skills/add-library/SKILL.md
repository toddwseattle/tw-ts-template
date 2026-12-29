---
name: add-library
description: Create a shared package in packages/ or connect one to an app. Use when code needs to be shared between apps, or when an @tmpl/* import can't be found.
argument-hint: 'Package name and type, e.g. "analytics universal" or "db-client node-only"'
---

# Add Library

## 1. Choose a type

| Type           | Runs in          | Node built-ins | Use for                                |
| -------------- | ---------------- | -------------- | -------------------------------------- |
| `universal`    | Browser and Node | Blocked        | Types, schemas, pure logic             |
| `node-only`    | Node             | Allowed        | Database clients, file I/O             |
| `browser-only` | Browser          | Blocked        | DOM utilities, React component library |

If the code is only types or schemas, add it to `packages/shared-types` instead.

## 2. Create it

```bash
pnpm add-library <name> <type> [--zod]
```

The script copies its configuration from `packages/shared-types`, so versions and compiler
settings match. It records the selected `runtime` for ESLint and the architecture check,
adds the public alias to `tsconfig.base.json`, and installs.

For React components, also run:

```bash
pnpm --filter <name> add --save-peer react
pnpm --filter <name> add -D react @types/react @testing-library/react
```

Packages have no build step. They export TypeScript source, and each app bundles what it uses.

## 3. Connect it to an app

```bash
pnpm --filter <app> add @tmpl/<name>@workspace:*
```

Declare it even though the path alias lets TypeScript resolve the import without it. The
bundler needs the real link.

## 4. Finish

Replace the stub in `src/lib/` and its test, and fill in the package's `AGENTS.md` with rules a
reader couldn't guess from the code. Then run `pnpm verify`.

If an import can't be found, check that the consumer declares the package, that the alias in
`tsconfig.base.json` matches the package's `name`, and that `pnpm install` has run.
