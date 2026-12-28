# CLAUDE.md — tw-ts-template

> **First use:** replace `@tmpl` with your project scope (e.g. `@myproject`) in
> `tsconfig.base.json` and each workspace `package.json`.

The canonical agent brief is **[AGENTS.md](AGENTS.md)**. Read that first.
Full patterns are in [.github/copilot-instructions.md](.github/copilot-instructions.md).

---

## Commands

```bash
# Root
pnpm dev                          # Web SPA dev server (http://localhost:5173)
pnpm build                        # Build all (shared-types → web, cli)
pnpm test                         # Run all tests in parallel
pnpm typecheck                    # Type-check all packages
pnpm verify                       # lint + typecheck + build + coverage + CLI smoke (CI gate)
pnpm lint                         # Lint all packages
pnpm lint:format                  # Format everything with Prettier

# Per-package
pnpm --filter web dev             # SPA dev server
pnpm --filter web test            # SPA Vitest (watch)
pnpm --filter web test:coverage   # SPA coverage report
pnpm --filter cli build           # CLI → dist/main.js
pnpm --filter cli start           # Run built CLI
pnpm test:smoke                   # Smoke-test built CLI (run build first)
pnpm --filter shared-types test   # Shared types Vitest
pnpm --filter web-e2e e2e         # Playwright e2e (starts the dev server)
pnpm --filter web-e2e e2e:ui      # Playwright interactive UI
```

## Architecture

```
apps/
├── web/          Vite 8 + React 19 + Tailwind CSS 4
├── web-e2e/      Playwright e2e
└── cli/          Node CLI (yargs) — future backend seed
packages/
└── shared-types/ Pure TS + Zod schemas, no Node built-ins
```

Full dependency and ownership map: [docs/agent/architecture.md](docs/agent/architecture.md).

## Key standards

- `packages/**` cannot import Node built-ins — ESLint `no-restricted-imports` enforces this
- Build order: `shared-types` → `web` and `cli` (both consume the package)
- Vitest environment: `jsdom` for `apps/web`, `node` everywhere else
- `pnpm verify` must pass before any PR

## Skills

| Skill                                    | When to use                                 |
| ---------------------------------------- | ------------------------------------------- |
| `.claude/skills/add-library`             | Add a new shared package to `packages/`     |
| `.claude/skills/add-astro-app`           | Add an Astro site + Playwright e2e project  |
| `.claude/skills/commit-code`             | Stage and commit with conventional messages |
| `.claude/skills/verify-repo`             | Full verification before PR                 |
| `.claude/skills/testing-review`          | Audit coverage and test quality             |
| `.claude/skills/update-docs`             | Keep docs in sync after significant changes |
| `.claude/skills/cleanup-hotspots`        | Refactor pass using madge + jscpd           |
| `.claude/skills/playwright-cli`          | Playwright e2e patterns and debugging       |
| `.claude/skills/link-workspace-packages` | Wire pnpm workspace dependencies            |

## Sub-agents

| Agent                            | Scope                                      |
| -------------------------------- | ------------------------------------------ |
| `.claude/agents/web-feature.md`  | `apps/web/` React components and pages     |
| `.claude/agents/cli-feature.md`  | `apps/cli/` commands and backend features  |
| `.claude/agents/shared-types.md` | `packages/shared-types/` types and schemas |
| `.claude/agents/verify-repo.md`  | Repo-wide verification                     |
