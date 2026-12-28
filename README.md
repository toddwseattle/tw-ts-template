# tw-ts-template

A pnpm monorepo template for TypeScript projects. Ships with a Vite SPA, a Node CLI,
shared types, Playwright e2e, and a complete agentic instruction stack for Claude Code,
GitHub Copilot, and Codex.

---

## What's included

```
apps/
├── web/          Vite 8 · React 19 · Tailwind CSS 4 · Vitest (jsdom)
├── web-e2e/      Playwright e2e
└── cli/          Node CLI (yargs) · Vitest (node) · future backend seed
packages/
└── shared-types/ Pure TypeScript + Zod schemas · no Node built-ins
```

**Toolchain:** pnpm 11 · TypeScript 6.0 strict · ESLint 9 flat config ·
Prettier 3 · Husky + lint-staged · GitHub Actions CI · Dependabot

**Agentic stack:** CLAUDE.md · AGENTS.md · `.claude/agents/` (thin stubs) ·
`.claude/skills/` (9 skills) · `.github/copilot-instructions.md` ·
`.github/test-instructions.md` · per-package AGENTS.md · ADR pattern ·
story-spec-driven workflow

---

## Prerequisites

- **Node 24** — use [nvm](https://github.com/nvm-sh/nvm): `nvm use`
- **pnpm 11** — `npm install -g pnpm@11` or `corepack enable && corepack prepare pnpm@11 --activate`

---

## Quick start

```bash
# 1. Clone or copy the template
git clone <this-repo> my-project
cd my-project

# 2. Rename the @tmpl scope to your project scope
#    (replace @tmpl with e.g. @myproject everywhere)
grep -r '@tmpl' --include='*.json' --include='*.ts' --include='*.md' -l
# Edit: tsconfig.base.json, packages/shared-types/package.json,
#       apps/web/package.json, apps/cli/package.json, and imports in *.ts

# 3. Install
pnpm install

# 4. Start the web app
pnpm dev                   # http://localhost:5173

# 5. Verify everything builds and tests pass
pnpm verify
```

---

## Commands

### Workspace-wide

| Command            | What it does                                              |
| ------------------ | --------------------------------------------------------- |
| `pnpm dev`         | Start web SPA dev server                                  |
| `pnpm build`       | Build all packages (shared-types → web, cli)              |
| `pnpm test`        | Run all Vitest tests in parallel                          |
| `pnpm typecheck`   | Type-check all packages                                   |
| `pnpm verify`      | lint + typecheck + build + coverage + CLI smoke (CI gate) |
| `pnpm lint`        | ESLint all packages                                       |
| `pnpm lint:format` | Prettier format everything                                |

### Per-package

```bash
pnpm --filter web dev                  # SPA dev server
pnpm --filter web test:coverage        # SPA coverage report
pnpm --filter cli build                # CLI → dist/main.js
pnpm --filter cli start                # Run built CLI (e.g. node dist/main.js hello Alice)
pnpm --filter shared-types test        # Shared types tests
pnpm --filter web-e2e e2e              # Playwright e2e (starts the dev server)
pnpm --filter web-e2e e2e:ui           # Playwright interactive UI
```

---

## Key conventions

### Shared packages must be browser-safe

`packages/**` cannot import Node built-ins (`fs`, `path`, `os`, `node:*`).
ESLint enforces this with `no-restricted-imports`. TypeScript enforces it by omitting
`@types/node` from `packages/shared-types/tsconfig.json`. Anything requiring Node
belongs in `apps/cli/` or a dedicated `node-only` package.

### Build order

```
packages/shared-types  →  apps/web
                       →  apps/cli
```

The root `build` script enforces this sequence. When adding new packages, run the
`link-workspace-packages` skill to wire them up correctly.

### Vitest environments

| Package                 | Environment | Reason                     |
| ----------------------- | ----------- | -------------------------- |
| `apps/web`              | `jsdom`     | React components need DOM  |
| `apps/cli`              | `node`      | CLI app — native Node APIs |
| `packages/shared-types` | `node`      | Pure TS — no DOM needed    |

### Coverage thresholds

70% is the CI gate (Vitest will fail the run if below). 80% is the quality target
(flagged by the `testing-review` skill).

---

## Adding to the workspace

### New shared library

Use the `add-library` skill in Claude Code:

```
> Use the add-library skill to create a shared-utils package (universal type)
```

This scaffolds `packages/shared-utils/`, wires the path alias in `tsconfig.base.json`,
and registers the ESLint scope rules.

### Astro site

Use the `add-astro-app` skill:

```
> Use the add-astro-app skill to add a marketing-site app
```

This creates `apps/marketing-site/` (Astro + React + Tailwind) and
`apps/marketing-site-e2e/` (Playwright) as a matched pair.

### Backend / API

`apps/cli/` is intentionally thin — it's designed to grow into a backend.
When you're ready, add `src/server.ts` to `apps/cli/` and update `vite.config.ts`,
or create a separate `apps/api/` workspace. File an ADR in `docs/agent/decisions/`.

---

## Agentic workflow

This template is designed for AI-assisted development. See:

| Document                          | Purpose                                          |
| --------------------------------- | ------------------------------------------------ |
| `CLAUDE.md`                       | Claude Code commands, architecture, skill index  |
| `AGENTS.md`                       | Cross-agent rules, stack table, hard constraints |
| `.github/copilot-instructions.md` | Authoritative coding standards (all AI systems)  |
| `.github/test-instructions.md`    | Vitest and Playwright patterns                   |
| `docs/agent/architecture.md`      | Dependency rules and workspace layout            |
| `docs/agent/testing.md`           | Test strategy and coverage targets               |
| `docs/agent/decisions/`           | Architectural Decision Records (ADRs)            |
| `docs/agent/stories/`             | Story specs for spec-driven development          |
| `docs/using-template/`            | How to use this template effectively             |

### Skills (`.claude/skills/`)

| Skill                     | Invoke when                           |
| ------------------------- | ------------------------------------- |
| `add-library`             | Adding a new shared package           |
| `add-astro-app`           | Adding an Astro site                  |
| `commit-code`             | Committing with conventional messages |
| `verify-repo`             | Full pre-PR verification              |
| `testing-review`          | Auditing test coverage                |
| `update-docs`             | Keeping docs in sync after changes    |
| `cleanup-hotspots`        | Refactoring with madge + jscpd        |
| `playwright-cli`          | Writing or debugging Playwright tests |
| `link-workspace-packages` | Wiring pnpm workspace dependencies    |

---

## Project structure in full

```
tw-ts-template/
├── apps/
│   ├── web/                   Vite SPA
│   │   └── src/
│   │       ├── components/    One file per component
│   │       ├── hooks/
│   │       ├── services/      API calls (no direct fetching in components)
│   │       ├── types/
│   │       ├── utilities/
│   │       ├── data/          Mock/seed data
│   │       └── test/setup.ts
│   ├── web-e2e/               Playwright
│   └── cli/
│       └── src/
│           ├── commands/      One file per verb; exports CommandModule + pure fns
│           ├── services/      (add when CLI grows)
│           ├── cli.ts         yargs root
│           └── main.ts        Shebang entry
├── packages/
│   └── shared-types/          Pure TS + Zod; no Node built-ins
│       └── src/lib/
├── docs/
│   ├── agent/
│   │   ├── architecture.md
│   │   ├── testing.md
│   │   ├── decisions/         ADRs
│   │   └── stories/           Story specs
│   ├── agents/                Shared workflow docs (referenced by .claude/agents/)
│   └── using-template/        How to use this template
├── .claude/
│   ├── agents/                Thin stubs → docs/agents/
│   └── skills/                9 skill files
├── .github/
│   ├── copilot-instructions.md
│   ├── test-instructions.md
│   └── workflows/ci.yml
├── tsconfig.base.json         Root TS config + @tmpl/* path aliases
├── eslint.config.cjs          ESLint 9 flat config
├── .prettierrc.cjs
├── .lintstagedrc.json
├── pnpm-workspace.yaml
└── package.json
```

---

## License

MIT
