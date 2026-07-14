# Skills Guide

Skills are reusable, AI-invocable procedures stored in `.claude/skills/<name>/SKILL.md`.
Each one bundles a step-by-step procedure, rationale, and done-criteria checklist for a
specific high-stakes operation.

## Invoking skills

From Claude Code, invoke a skill by name:

```
> Use the add-library skill to create a shared-utils package (universal type)
> Use the commit-code skill
> Use the verify-repo skill
```

Skills accept optional arguments described in their `argument-hint` frontmatter field.
Claude Code reads the skill file and follows the procedure, prompting you for any missing
inputs.

---

## `add-library`

**When to use:** Adding a new shared package to `packages/`.

**Argument:** Package name + type. Example: `"analytics universal"` or `"firestore-client node-only"`

### Package types

| Type           | Node built-ins       | Vitest env | Use for                                                   |
| -------------- | -------------------- | ---------- | --------------------------------------------------------- |
| `universal`    | ❌ blocked by ESLint | `node`     | Types, schemas, pure utilities — safe in browser and Node |
| `node-only`    | ✅ allowed           | `node`     | DB clients, file I/O, server-only utilities               |
| `browser-only` | ❌ blocked by ESLint | `jsdom`    | React component libraries, DOM utilities                  |

### What the skill does

1. Creates `packages/<name>/` with `package.json`, `tsconfig.json`, `vite.config.ts`,
   `src/index.ts`, and `src/lib/<name>.ts` stub
2. Adds a path alias to `tsconfig.base.json`: `"@tmpl/<name>": [...]`
3. Updates the `no-restricted-imports` ESLint config (for `universal` and `browser-only` types)
4. Adds an `AGENTS.md` for the new package
5. Runs `pnpm install` to wire workspace links

### Example invocations

```
> Use the add-library skill to add a shared-utils package (universal type, no Zod)
> Use the add-library skill to add a db-client package (node-only type)
> Use the add-library skill to add a ui-components package (browser-only, needs Zod: no)
```

After the skill runs, wire the new package into consuming apps with `link-workspace-packages`.

---

## `add-astro-app`

**When to use:** Adding a marketing site, docs site, or content-heavy Astro app.

**Argument:** App name. Example: `"marketing-site"` or `"docs"`

### What the skill does

1. Scaffolds `apps/<name>/` via `pnpm create astro@latest` (minimal template, strict TS)
2. Adds React integration, Tailwind CSS 4, and Vitest
3. Updates the tsconfig to extend `tsconfig.base.json`
4. Creates `apps/<name>-e2e/` as a paired Playwright project
5. Wires both into `pnpm-workspace.yaml` (if not already covered by `apps/*` glob)
6. Adds `AGENTS.md` for both packages

### Example invocations

```
> Use the add-astro-app skill to add a marketing-site app
> Use the add-astro-app skill to add a docs app
```

After scaffolding, start the dev server with `pnpm --filter <name> dev` and confirm the
Playwright project can reach it before writing e2e tests.

---

## `commit-code`

**When to use:** Staging and committing changes — enforces Conventional Commits format.

**Argument:** Optional scope or issue ID. Example: `"web"` or `"issue: 42"`

### What the skill does

1. Runs `git status -sb` and `git diff --stat` to summarize changes
2. Checks if the changeset is large enough to warrant splitting (>10 files or >1000 lines)
3. Flags any files that might contain secrets before staging
4. Stages files intentionally (never `git add .`)
5. Proposes a Conventional Commits message: `<type>(<scope>): <summary>`
6. You approve the message before the commit runs

### Commit types

| Type       | When                            |
| ---------- | ------------------------------- |
| `feat`     | New feature or behavior         |
| `fix`      | Bug fix                         |
| `refactor` | Behavior-preserving restructure |
| `test`     | Adding or fixing tests          |
| `docs`     | Documentation only              |
| `chore`    | Build, tooling, CI changes      |

### Example invocations

```
> Use the commit-code skill
> Use the commit-code skill with scope "web"
> Use the commit-code skill for issue: 47
```

---

## `verify-repo`

**When to use:** Before any PR, after structural changes, or when CI is failing.

**Argument:** Optional `"quick"` (skip build) or `"fix"` (auto-fix lint)

### What the skill does

1. Runs `pnpm run verify` (typecheck → build → test)
2. If that fails, runs each step individually to identify which layer broke
3. Checks lint separately (`pnpm run lint`)
4. Reports pass/fail per package with actionable next steps

### Primary command

```bash
pnpm run verify
```

This is the single command you need before a PR. The skill adds diagnostic steps when it fails.

### Example invocations

```
> Use the verify-repo skill
> Use the verify-repo skill quick    # skip build, just typecheck + test
> Use the verify-repo skill fix      # attempt eslint --fix before reporting
```

---

## `testing-review`

**When to use:** Auditing test coverage, before a sprint review, or when coverage CI fails.

**Argument:** Optional scope. Example: `"packages/shared-types"` or `"apps/web --review-only"`

### What the skill does

1. Runs coverage for all packages (`pnpm -r test:coverage`)
2. Reports packages below 70% (CI gate) and below 80% (quality target) separately
3. Runs `jscpd` to find duplicated test or source code
4. Runs `madge` to check for circular dependencies
5. Ranks coverage gaps by risk (frequently-changed files score higher)
6. Proposes specific test additions for the highest-risk gaps

### Coverage targets

| Threshold | Meaning                                |
| --------- | -------------------------------------- |
| 70%       | CI gate — builds fail below this       |
| 80%       | Quality target — flagged by this skill |

### Example invocations

```
> Use the testing-review skill
> Use the testing-review skill for packages/shared-types
> Use the testing-review skill for apps/web --review-only
```

---

## `update-docs`

**When to use:** After adding packages, renaming skills/agents, or restructuring directories.

**Argument:** Optional scope. Example: `"agent-docs"`, `"README"`, or `"skills"`

### What the skill does

Audits five areas for staleness:

1. **`CLAUDE.md`** — skills table, sub-agents table, commands, architecture tree
2. **`AGENTS.md`** — stack table, workspace layout, sub-agents table
3. **`.github/copilot-instructions.md`** — workspace layout, patterns
4. **Per-package `AGENTS.md`** — rules, commands, structural constraints
5. **`docs/agent/`** — architecture, testing strategy, ADRs

Reports stale references and proposes specific edits. Does not auto-apply — you review
and approve each change.

### Example invocations

```
> Use the update-docs skill
> Use the update-docs skill for agent-docs    # only CLAUDE.md, AGENTS.md
> Use the update-docs skill for README
```

---

## `cleanup-hotspots`

**When to use:** Before adding a feature to a complex file, or after a module grows large.

**Argument:** Optional scope paths. Example: `"apps/web/src/components"` or `"packages/shared-types"`

### What the skill does

1. Establishes baseline — tests must be green before touching anything
2. Runs `jscpd` to find duplicated code
3. Runs `madge` to find circular dependencies and large import fans
4. Identifies files over 200 lines
5. Proposes behavior-preserving refactors (extract, merge, reorganize)
6. Runs `pnpm verify` after each refactor to confirm no regressions

The key constraint: **no behavior changes**. Rename, move, extract — but don't fix bugs
or add features in the same PR.

### Example invocations

```
> Use the cleanup-hotspots skill
> Use the cleanup-hotspots skill for apps/web/src/components
> Use the cleanup-hotspots skill for packages/shared-types
```

---

## `playwright-cli`

**When to use:** Writing, debugging, or extending Playwright e2e tests.

**Argument:** Optional test file or scenario. Example: `"auth flow"` or `"src/checkout.spec.ts"`

### What the skill does

- Explains the `apps/web-e2e/` project structure and test conventions
- Provides Playwright patterns used in this repo (page objects, fixtures, `webServer`)
- Guides test writing for a specific scenario when given a description
- Debugs failing tests using `--headed`, `--debug`, and trace viewer
- Shows how to scope tests to a single file or scenario

### Key commands

```bash
pnpm --filter web-e2e e2e             # Run all tests
pnpm --filter web-e2e e2e:ui          # Interactive Playwright UI
pnpm --filter web-e2e e2e:report      # Show last HTML report
```

### Example invocations

```
> Use the playwright-cli skill to write a test for the login flow
> Use the playwright-cli skill to debug src/checkout.spec.ts
> Use the playwright-cli skill — what's the page object pattern for this repo?
```

---

## `link-workspace-packages`

**When to use:** After adding a new package with `add-library` and needing to import it
from an app, or when a `@tmpl/*` import fails with "cannot find module."

**Argument:** Consumer and provider. Example: `"web needs shared-utils"` or `"cli needs @tmpl/db-client"`

### What the skill does

1. Identifies the consumer (the package that needs to import) and provider (the one being imported)
2. Runs `pnpm --filter <consumer> add @tmpl/<provider>@workspace:*`
3. Verifies the `package.json` dependency was added correctly
4. Checks the `tsconfig.base.json` path alias exists for the provider
5. Runs `pnpm install` and `pnpm typecheck` to confirm the link works

### Example invocations

```
> Use the link-workspace-packages skill — web needs shared-utils
> Use the link-workspace-packages skill — cli needs @tmpl/db-client
> Use the link-workspace-packages skill — my import from @tmpl/analytics is failing
```

---

## Adding a new skill

Skills live in `.claude/skills/<name>/SKILL.md`. Use this frontmatter format:

```markdown
---
name: <kebab-case-name>
description: <one-line description for the skills table in CLAUDE.md>
argument-hint: 'Optional: describe what arguments the skill accepts'
---
```

After adding a skill, run the `update-docs` skill to add it to the `CLAUDE.md` and
`AGENTS.md` skills tables.
