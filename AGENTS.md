# AGENTS.md — tw-ts-template

> **First use:** replace `@tmpl` with your project scope in `tsconfig.base.json`
> and each workspace `package.json`. Delete this notice when done.

## Project Summary

pnpm monorepo template for TypeScript projects. Includes a Vite SPA (React 19 +
Tailwind CSS 4), a Node CLI (yargs, potential future backend), shared types, and
Playwright e2e. Uses ESLint 9 flat config, Prettier, and Husky + lint-staged.

## Stack

| Layer           | Technology                          |
| --------------- | ----------------------------------- |
| Package manager | pnpm 11 (workspaces)                |
| Language        | TypeScript 6.0, strict: true        |
| SPA             | Vite 8, React 19, Tailwind CSS 4    |
| Node/CLI        | Vite 8 lib mode, yargs 18           |
| Shared schemas  | Zod 4                               |
| Test            | Vitest 4 (jsdom / node per package) |
| e2e             | Playwright                          |
| Lint            | ESLint 9 flat config                |
| Formatter       | Prettier 3                          |

> **Version ceilings:** TypeScript is held below 6.1 (`typescript-eslint` peer dep)
> and ESLint is held on the 9.x line (`eslint-plugin-react`/`jsx-a11y`/`import` peer
> deps). `pnpm outdated` will show newer majors available for these — do not bump
> without re-checking the peer ranges. Details:
> [`docs/agent/decisions/0002-dependency-version-ceilings.md`](docs/agent/decisions/0002-dependency-version-ceilings.md).

## Workspace Layout

```
apps/
├── web/          Vite SPA — src/components, hooks, services, types, utilities
├── web-e2e/      Playwright e2e
└── cli/          Node CLI — src/commands/
packages/
└── shared-types/ Pure TS + Zod — no Node built-ins
```

## Sub-agents

| Agent        | File                             | Scope                    |
| ------------ | -------------------------------- | ------------------------ |
| web-feature  | `.claude/agents/web-feature.md`  | `apps/web/`              |
| cli-feature  | `.claude/agents/cli-feature.md`  | `apps/cli/`              |
| shared-types | `.claude/agents/shared-types.md` | `packages/shared-types/` |
| verify-repo  | `.claude/agents/verify-repo.md`  | Full workspace           |

When crossing boundaries (e.g. a new type in shared-types consumed by web), complete
shared-types changes first, run `pnpm --filter shared-types build`, then move to web.

## Hard Rules

1. **`strict: true` stays on.** No `any`, no `@ts-ignore`, no loosening of `tsconfig.json`
   without an ADR in `docs/agent/decisions/`.
2. **No Node built-ins in `packages/`.** ESLint enforces this. Move I/O to `apps/cli/`.
3. **No secrets committed.** Use `.env.local` (gitignored) and `.env.example`.
4. **Conventional Commits.** `type(scope): summary`. Use the `commit-code` skill.
5. **`pnpm verify` must pass** before any PR.
6. **Build order:** `shared-types` before `web` and `cli`.

## Commands — Run Before Declaring Work Done

```bash
pnpm run lint       # ESLint + Prettier check
pnpm run typecheck  # tsc across all packages
pnpm run build      # Production build
pnpm run test:coverage  # Vitest across all packages, 70% coverage gate
pnpm run test:smoke # Runs the built CLI
# Or all at once (this is what CI runs):
pnpm run verify
```

## Adding New Packages or Apps

Use the skills:

- `.claude/skills/add-library` — new `packages/<name>` with ESLint scope + path alias
- `.claude/skills/add-astro-app` — Astro site + Playwright e2e project

## Pointers into `docs/agent/`

| Guide                        | What it covers                                  |
| ---------------------------- | ----------------------------------------------- |
| `docs/agent/architecture.md` | System layout, dependency rules, team ownership |
| `docs/agent/testing.md`      | What to test, Vitest + Playwright patterns      |
| `docs/agent/decisions/`      | ADR index (toolchain choices, version ceilings) |
