# Using tw-ts-template

This section walks through how to work effectively with this template — both as a human and
when collaborating with AI coding assistants.

## Guides

| Guide                                     | What it covers                                      |
| ----------------------------------------- | --------------------------------------------------- |
| [Getting Started](getting-started.md)     | Clone, rename the `@tmpl` scope, install, verify    |
| [Story Creation](story-creation.md)       | Writing story specs before writing code             |
| [Agent Directories](agent-directories.md) | How CLAUDE.md, AGENTS.md, skills, and agents relate |
| [Skills Guide](skills-guide.md)           | All 9 skills — when and how to invoke each one      |

## Quick orientation

The template gives you a ready-to-use monorepo with:

- **`apps/web/`** — Vite 8 SPA (React 19 + Tailwind CSS 4 + Vitest jsdom)
- **`apps/web-e2e/`** — Playwright e2e suite for the SPA
- **`apps/cli/`** — Node CLI (yargs + Vitest node), designed to grow into a backend
- **`packages/shared-types/`** — Pure TypeScript + Zod, browser-and-Node-safe

The agentic instruction stack (CLAUDE.md, AGENTS.md, skills, per-package AGENTS.md) keeps
any AI assistant aligned to the workspace conventions without repeated re-briefing.

## The three most important habits

1. **Write a story spec before writing code.** See [story-creation.md](story-creation.md).
2. **Run `pnpm verify` before any PR.** It runs typecheck + build + test in order.
3. **Use skills for structural changes** (new packages, Astro apps, workspace links).
   Skills carry the full wiring checklist so nothing gets missed.
