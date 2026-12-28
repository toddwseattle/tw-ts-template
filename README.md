# tw-ts-template

A pnpm monorepo template for TypeScript projects. Ships with a Vite SPA, a Node CLI,
shared types, Playwright e2e, and a compact setup for Claude Code, GitHub Copilot and Codex.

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

**Agent setup:** one `AGENTS.md` brief shared by Claude Code, GitHub Copilot and Codex ·
per-package briefs · 4 skills · a reviewer agent · story specs · ADRs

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

| Command            | What it does                                               |
| ------------------ | ---------------------------------------------------------- |
| `pnpm dev`         | Start web SPA dev server                                   |
| `pnpm build`       | Build the apps                                             |
| `pnpm test`        | Run all Vitest tests in parallel                           |
| `pnpm typecheck`   | Type-check all packages                                    |
| `pnpm verify`      | lint + typecheck + build + coverage + smoke and hook tests |
| `pnpm lint`        | ESLint all packages                                        |
| `pnpm lint:format` | Prettier format everything                                 |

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

## Conventions

- **Shared packages run in the browser and Node**, unless created as `node-only` or
  `browser-only`. ESLint blocks Node built-ins in all but `node-only` packages.
- **70% test coverage is enforced** in every package, and untested files count. Aim for 80%.
- **TypeScript and ESLint are held back on purpose.** See
  [ADR 0002](docs/agent/decisions/0002-dependency-version-ceilings.md).

[AGENTS.md](AGENTS.md) has the full rules, for people as well as agents.

---

## Adding to the workspace

**A shared package:** run the script, or ask your assistant to use the `add-library` skill.

```bash
pnpm add-library shared-utils universal     # or node-only, browser-only
pnpm --filter web add @tmpl/shared-utils@workspace:*
```

**An Astro site:** ask your assistant to use the `add-astro-app` skill. It creates the site and
a matching Playwright project.

**A backend:** `apps/cli/` is meant to grow into one. Add `src/server.ts` there, or create
`apps/api/`, and record the choice as an ADR.

---

## Working with agents

1. Write a story in `docs/agent/stories/` with testable acceptance criteria.
2. Ask your assistant to implement it. `pnpm verify` tells you both whether it works.
3. Have the `reviewer` agent check the result against the story, then open a PR.

| Guide                                                     | What it covers                        |
| --------------------------------------------------------- | ------------------------------------- |
| [Getting started](docs/using-template/getting-started.md) | Rename the scope, install, verify     |
| [Story creation](docs/using-template/story-creation.md)   | Writing specs an agent can build from |
| [Agent setup](docs/using-template/agent-directories.md)   | What each instruction file is for     |
| [Decisions](docs/agent/decisions/)                        | Why the template is built this way    |

---

## License

MIT
