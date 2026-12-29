# Using tw-ts-template

This section walks through how to work effectively with this template — both as a human and
when collaborating with AI coding assistants.

## Guides

| Guide                                 | What it covers                                                 |
| ------------------------------------- | -------------------------------------------------------------- |
| [Getting Started](getting-started.md) | Clone, install, set your package scope, verify                 |
| [Story Creation](story-creation.md)   | Writing story specs before writing code                        |
| [Agent Setup](agent-directories.md)   | How AGENTS.md, CLAUDE.md, skills and the reviewer fit together |

## The three most important habits

1. **Write a story spec before building a feature.** See [story-creation.md](story-creation.md).
2. **Run `pnpm verify` before any PR.** Use `pnpm verify:full` for all three CI suites.
3. **Use the skills to add packages and apps.** They cover the wiring that is easy to miss.
