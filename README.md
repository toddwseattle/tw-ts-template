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

**Toolchain:** pnpm 12 · TypeScript 6.0 strict · ESLint 9 flat config ·
Prettier 3 · Husky + lint-staged · GitHub Actions CI · Dependabot

**Agent setup:** one `AGENTS.md` brief shared by Claude Code, GitHub Copilot and Codex ·
per-package briefs · 4 skills · a reviewer agent · story specs · ADRs

---

## Prerequisites

- **Node 26 LTS** — use [nvm](https://github.com/nvm-sh/nvm): `nvm install`
- **pnpm 12** — install the version in `package.json` with `npm install -g "$(node -p "require('./package.json').packageManager")"`

---

## Quick start

```bash
# 1. Clone or copy the template
git clone <this-repo> my-project
cd my-project

# 2. Install
pnpm install

# 3. Replace the placeholder package scope with your own
pnpm init-scope @myproject --dry-run
pnpm init-scope @myproject

# 4. Start the web app
pnpm dev                   # http://localhost:5173

# 5. Verify everything builds and tests pass
pnpm verify
```

---

## Commands

### Workspace-wide

| Command                   | What it does                                                   |
| ------------------------- | -------------------------------------------------------------- |
| `pnpm dev`                | Start web SPA dev server                                       |
| `pnpm build`              | Build the apps                                                 |
| `pnpm test`               | Run all Vitest tests in parallel                               |
| `pnpm typecheck`          | Type-check all packages                                        |
| `pnpm check`              | Lint, boundaries, types and unit tests                         |
| `pnpm verify`             | Lint, boundaries, types, build, coverage, smoke and hook tests |
| `pnpm verify:full`        | Run all three CI suites locally (requires Git and Chromium)    |
| `pnpm check:architecture` | Check dependencies, public exports and runtime boundaries      |
| `pnpm lint`               | ESLint all packages                                            |
| `pnpm lint:format`        | Prettier format everything                                     |

For `pnpm verify:full`, install the browser once with
`pnpm --filter web-e2e exec playwright install chromium`. Playwright launches Vite on a
port derived from the checkout path and refuses to use an unrelated server. Set
`PLAYWRIGHT_BASE_URL` to use an existing server. CI keeps failed browser traces and
screenshots for seven days.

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
  `browser-only`. The generator records this choice in the
  package manifest's `runtime` field. Declare dependencies explicitly, import only the
  public package root, and keep the workspace graph acyclic. To add a Node app outside
  `apps/cli` or `apps/*-e2e`, set `"runtime": "node-only"` in its manifest.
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

| Guide                                                     | What it covers                                    |
| --------------------------------------------------------- | ------------------------------------------------- |
| [Getting started](docs/using-template/getting-started.md) | Rename the scope, install, verify                 |
| [Story creation](docs/using-template/story-creation.md)   | Writing specs an agent can build from             |
| [Agent setup](docs/using-template/agent-directories.md)   | What each instruction file is for                 |
| [Agent evaluations](evals/README.md)                      | Compare tools on repeatable CLI and library tasks |
| [Decisions](docs/agent/decisions/)                        | Why the template is built this way                |

---

## License

MIT
