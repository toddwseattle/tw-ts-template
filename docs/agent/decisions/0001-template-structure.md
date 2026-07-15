# ADR 0001 — Template Structure and Toolchain

**Status:** Accepted  
**Date:** 2026-07-13

## Context

Needed a reusable TypeScript monorepo template supporting:

- Vite SPA with Tailwind CSS 4
- Node CLI / future backend
- Shared types library
- Optional Astro site

## Decision

**pnpm 11 workspaces** over npm/yarn/NX.

- Strict hoisting prevents phantom dependencies
- `workspace:*` protocol for linking internal packages
- No NX: simpler for small-to-medium repos; add NX if task caching becomes a bottleneck

**TypeScript 6.0 `strict: true`** everywhere (see [ADR 0002](0002-dependency-version-ceilings.md)
for why it's held below 6.1).

- `packages/` tsconfigs omit `@types/node` to enforce browser+Node safety
- Root `tsconfig.base.json` holds path aliases; each package extends it

**ESLint 9 flat config** with `FlatCompat` for legacy extends.

- `simple-import-sort` enforces import order
- `no-restricted-imports` in `packages/**` blocks Node built-ins at the lint level
- TypeScript's missing `@types/node` catches the same at the type level (two-layer defence)

**Vitest 4** for all test environments.

- `environment: 'jsdom'` for `apps/web`
- `environment: 'node'` for `apps/cli` and `packages/*`
- Same test runner, different environment per package

**Playwright** in `apps/web-e2e/` as a separate workspace package.

- Mirrors the NX `website-e2e` pattern from autosoft-workspace
- Keeps e2e config and tests isolated; `webServer` auto-starts the dev server

**Skill-based extensibility** over default stubs for Astro and additional libraries.

- `add-library` skill: scaffolds `packages/<name>` with full wiring
- `add-astro-app` skill: scaffolds Astro 5 + React islands + paired Playwright project
- One default library (`shared-types`) to demonstrate path aliases and ESLint enforcement

## Alternatives Considered

- **NX**: rejected for now — adds significant config surface; `pnpm --filter` covers the
  build orchestration needs of a small repo
- **Turborepo**: rejected — similar reasons; revisit if build times become a problem
- **Zod optional**: accepted — `shared-types` includes Zod by default since schema
  validation is near-universal; it can be removed from the package if not needed
