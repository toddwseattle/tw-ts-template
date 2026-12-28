# ADR 0003 — Agent Instructions

**Status:** Accepted
**Date:** 2026-12-28

## Context

The template described itself to agents in several overlapping places: `AGENTS.md`,
`CLAUDE.md`, `.github/copilot-instructions.md`, `docs/agent/` and `docs/agents/`. Three of
them claimed to be authoritative, and one rule was repeated in 14 files. Copies drifted, and
some described commands and checks that didn't exist.

Claude Code also skips `AGENTS.md` by default when a `CLAUDE.md` exists, so the rules and
per-package briefs weren't loaded automatically.

## Decision

**One brief, imported everywhere.** `AGENTS.md` holds the rules. Each `CLAUDE.md` imports the
`AGENTS.md` beside it, and `copilot-instructions.md` points to the root one.

**Write down only what the code can't show:** commands, boundaries, surprises and conventions.
No stack tables, directory trees or general framework advice.

**Prefer a check to a sentence.** If a rule can be enforced by lint, types, tests or CI, do
that. Prose is for the rest.

**One independent `reviewer` agent, no per-package feature agents.** A feature usually crosses
packages, and splitting it between agents loses context. A reviewer is useful because it hasn't
seen the reasoning behind the change.

**Skills are for procedures with steps that are easy to miss.** A single command, such as
`pnpm verify`, doesn't need one. Mechanical steps belong in a script the skill calls, such as
`pnpm add-library`.

## Consequences

- A rule changes in one file.
- Before adding an instruction, ask whether a capable agent would get this wrong without it.
  When the answer becomes no, delete it.
- An app or package with rules of its own needs an `AGENTS.md` and a one-line `CLAUDE.md`.
