# Copilot Instructions — tw-ts-template

This is a pnpm monorepo with TypeScript strict mode throughout.

**Before starting any task:** replace `@tmpl` with your project scope in `tsconfig.base.json`
and each workspace `package.json`.

---

## Stack

| Layer           | Technology                                      |
| --------------- | ----------------------------------------------- |
| Package manager | pnpm 11 (workspaces)                            |
| Language        | TypeScript 6.0, strict: true                    |
| SPA build       | Vite 8                                          |
| SPA framework   | React 19, Tailwind CSS 4                        |
| Node build      | Vite 8 (lib/ESM mode)                           |
| CLI framework   | yargs 18                                        |
| Shared schemas  | Zod 4                                           |
| Test runner     | Vitest 4 (jsdom for web, node for cli/packages) |
| e2e             | Playwright                                      |
| Lint            | ESLint 9 flat config + simple-import-sort       |
| Format          | Prettier 3                                      |
| Pre-commit      | Husky 9 + lint-staged                           |

> TypeScript is held below 6.1 and ESLint is held on 9.x — both are peer-dependency
> ceilings from `typescript-eslint` and the ESLint plugin set, not oversights. See
> `docs/agent/decisions/0002-dependency-version-ceilings.md` before bumping either.

---

## Workspace Layout

```
apps/
├── web/          Vite SPA (React 19 + Tailwind CSS 4)
├── web-e2e/      Playwright e2e for the SPA
└── cli/          Node CLI (yargs) — potential future backend seed
packages/
└── shared-types/ Pure TS types + Zod schemas (no Node built-ins)
```

---

## Key Rules

### TypeScript

- `strict: true` everywhere. No `any`, no `// @ts-ignore` without an ADR.
- Use `import type` for type-only imports.
- Infer return types on component functions; add explicit types on public APIs.

### Imports & modules

- `simple-import-sort` enforces import order — ESLint will auto-fix on save.
- Use `@tmpl/shared-types` path alias for cross-package imports.
- `packages/**` must not import Node built-ins (`fs`, `path`, `os`, `node:*`, etc.) —
  ESLint enforces this. Node-only logic lives in `apps/cli/` or `apps/api/`.

### React (apps/web)

- Functional components only. One component per file, filename = component name.
- Named exports for all components and utilities.
- No prop-types (TypeScript covers it). No `react/react-in-jsx-scope` needed.
- Tailwind CSS 4: `@import "tailwindcss"` in `src/index.css`. No inline styles.

### Node CLI (apps/cli)

- Vitest environment: `node`.
- Pure ESM output (Vite lib mode, `formats: ['es']`).
- Commands live in `src/commands/`, each exports a `CommandModule` and any pure functions
  that can be unit-tested independently of yargs.

### shared-types (packages/shared-types)

- Zero runtime deps except `zod` for schemas. No `@types/node` in tsconfig (enforced).
- Export types and Zod schemas from `src/index.ts`.
- Vitest environment: `node` (schemas are pure TS, no DOM needed).

### Testing

- Colocate tests: `foo.ts` → `foo.test.ts` (or `foo.test.tsx` for React).
- Vitest globals enabled (`globals: true`); no need to import `describe`/`it`/`expect`.
- Coverage thresholds: 70% CI gate. Aspirational target: 80%.
- See `.github/test-instructions.md` for detailed patterns.

### Commits

- Conventional Commits: `type(scope): summary` — use the `commit-code` skill.
- Run `pnpm verify` before pushing.

### Done criteria for any task

1. `pnpm run lint` passes
2. `pnpm run typecheck` passes
3. `pnpm run test` passes (all packages)
4. `pnpm run build` passes

---

## What to Avoid

- Do not use `any` as a TypeScript type.
- Do not import Node built-ins in `packages/`.
- Do not add `// eslint-disable` without a comment explaining why.
- Do not use class components in React.
- Do not prop-drill beyond two levels — use React Context.
- Do not commit `.env` files or secrets.
