# Agent Directories

The template ships with a layered instruction stack that keeps AI assistants aligned to
workspace conventions without requiring you to re-brief them every session.

## The hierarchy

```
CLAUDE.md                          ← Claude Code reads this first, every session
AGENTS.md                          ← Cross-agent brief (Codex, Copilot, Claude)
.github/copilot-instructions.md    ← Authoritative coding standards (all AI systems)
.github/test-instructions.md       ← Vitest and Playwright patterns
docs/agent/architecture.md         ← Dependency rules and workspace layout
docs/agent/testing.md              ← Test strategy and coverage targets
docs/agent/decisions/              ← ADRs
docs/agent/stories/                ← Story specs
├── apps/web/AGENTS.md             ← Per-package brief (web SPA)
├── apps/cli/AGENTS.md             ← Per-package brief (CLI)
└── packages/shared-types/AGENTS.md ← Per-package brief (shared types)
.claude/agents/                    ← Claude Code sub-agent stubs
.claude/skills/                    ← Claude Code skill files
docs/agents/                       ← Shared workflow docs for .claude/agents/
```

## Layer by layer

### `CLAUDE.md` — Claude Code session brief

Claude Code reads `CLAUDE.md` at the start of every session. It is intentionally short:

- Available commands (`pnpm dev`, `pnpm verify`, etc.)
- Architecture overview (three-sentence version)
- Key constraints (e.g. `packages/` cannot import Node built-ins)
- Skills table with one-line descriptions
- Sub-agents table with one-line scopes

Think of it as the on-call runbook: just enough to act without re-reading everything else.
It delegates depth to `AGENTS.md` and `.github/copilot-instructions.md`.

### `AGENTS.md` — Cross-agent brief

`AGENTS.md` is the authoritative brief for AI agents that don't use Claude Code
(GitHub Copilot, OpenAI Codex, custom agents). It duplicates less than you'd expect:
it focuses on _workflow_ and _hard rules_ rather than code patterns (those live in
`copilot-instructions.md`).

Contents:

- Full stack table (tools, versions, purposes)
- Hard constraints (the "always/never" rules)
- Sub-agent scope table
- Story-spec workflow summary

### `.github/copilot-instructions.md` — Coding standards (authoritative)

This is the single source of truth for _how code is written_ across all AI systems.
It is read by GitHub Copilot automatically; Claude Code and other agents reference it
via CLAUDE.md. Contents:

- Workspace layout
- TypeScript rules (strict, no `any`, etc.)
- Import conventions (path aliases, module resolution)
- React patterns (functional components, named exports, no prop drilling >2 levels)
- Node CLI patterns (thin commands, pure handler functions, services layer)
- `shared-types` rules (browser-safe, Zod for runtime validation)
- Testing rules (role/label queries, node environment for CLI, no mocking DB)
- Done criteria checklist

**When conventions change, update this file first.** Everything else references it.

### `.github/test-instructions.md` — Testing patterns

Focused reference for Vitest and Playwright patterns. Referenced explicitly by the
`testing-review` and `playwright-cli` skills. Covers:

- Vitest environment per package
- Testing Library query priority
- Coverage thresholds and reporting
- Playwright `webServer` auto-start, fixtures, page object pattern

### `docs/agent/architecture.md` — Dependency rules

The canonical map of what can import from what. Useful when adding new packages or
reasoning about where code belongs.

### `docs/agent/decisions/` — ADRs

Architectural Decision Records. One file per significant decision, numbered sequentially:
`0001-template-structure.md`, `0002-auth-approach.md`, etc.

Format: Context → Decision → Alternatives Considered.

File an ADR whenever you make a call that future-you (or a new contributor) would otherwise
question: "why did we use yargs?", "why is Zod in shared-types but optional?", "why
separate web-e2e workspace?"

### Per-package `AGENTS.md`

Each `apps/` and `packages/` directory has its own `AGENTS.md`. These are the most-read
agent files during feature work — an agent working on the CLI reads `apps/cli/AGENTS.md`;
one working on shared types reads `packages/shared-types/AGENTS.md`.

They contain:

- The package's Vitest environment and build type
- Rules specific to this package (e.g. "no Node built-ins" for shared-types)
- Available commands for this package
- Structural constraints (e.g. "one command per file in `src/commands/`")

**Update these when you add directories, change conventions, or change the build.**

### `.claude/agents/` — Sub-agent stubs

Thin stub files that Claude Code uses to spawn focused sub-agents. Each stub references the
corresponding doc in `docs/agents/` for the full workflow. The thin-stub pattern keeps
stub files small and the real content in a single place that both human and agent can read.

```
.claude/agents/
├── web-feature.md      → docs/agents/web-feature.md
├── cli-feature.md      → docs/agents/cli-feature.md
├── shared-types.md     → docs/agents/shared-types.md
└── verify-repo.md      → docs/agents/verify-repo.md
```

To spawn a sub-agent from Claude Code:

```
> Use the web-feature agent to add a dark mode toggle
```

### `docs/agents/` — Shared agent workflow docs

The full workflow doc for each agent. Because they live in `docs/agents/` (not `.claude/`),
they are readable by any tool — GitHub Copilot, a human, a CI script.

### `.claude/skills/` — Skill files

Skills are invocable procedures for structural, high-stakes, or multi-step operations.
See [skills-guide.md](skills-guide.md) for full details on each skill.

## When to update the stack

| Change                                   | Files to update                                                                                      |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Add a new package                        | `CLAUDE.md` architecture, `AGENTS.md` stack table, `docs/agent/architecture.md`, root `build` script |
| Add a new skill                          | `CLAUDE.md` skills table, `AGENTS.md` skills section                                                 |
| Change a coding convention               | `.github/copilot-instructions.md` first, then reference sites                                        |
| Add a significant architectural decision | `docs/agent/decisions/<next-number>-<slug>.md`                                                       |
| Change directory structure               | Per-package `AGENTS.md`, `docs/agent/architecture.md`, `CLAUDE.md` tree                              |

The `update-docs` skill walks this checklist automatically — invoke it after any
significant structural change.
