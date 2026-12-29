# Story: Verify changes in isolated worktrees

**Status:** Done

## Context

A developer should be able to run the same checks as CI from a new checkout, even if
another agent has a dev server running. Keep the existing package generators, source
exports and review workflow.

## Acceptance criteria

- [x] A frozen install on the selected Node LTS and pnpm builds both applications,
      typechecks every workspace and exercises the bundled CLI.
      **Proof** `pnpm install --frozen-lockfile && pnpm verify`
- [x] Invalid cross-workspace imports and dependency cycles fail with an actionable error.
      **Proof** `node --test scripts/architecture.test.mjs`
- [x] A developer can preview a scope rename without changing the checkout.
      **Proof** `node --test scripts/init-scope.test.mjs`
- [x] Browser tests start an isolated server or use the supplied URL. A failed test
      keeps evidence for debugging.
      **Proof** Two concurrent `pnpm --filter web-e2e e2e` runs passed on separate
      ports. With `PLAYWRIGHT_BASE_URL`, a production preview passed and a deliberately
      wrong heading produced a screenshot and a trace.
- [x] The four shared skills are discoverable from both agent directories.
      **Proof** `node --test scripts/skills.test.mjs` checks the four skill links.
- [x] Agent upgrades can be compared on fixed tasks using independent checks.
      **Proof** The three graders in `evals/README.md` accepted passing fixtures and
      rejected invalid ones, including a Node-only library in place of a universal one.

## Out of scope

- Changing the published CLI interface, adding a model API or running paid model benchmarks.
