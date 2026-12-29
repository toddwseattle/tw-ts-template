# ADR 0002 — Dependency Version Ceilings

**Status:** Accepted
**Date:** 2026-07-14

## Context

As a template repository, all workspace dependencies were audited and bumped to the
latest version compatible with the rest of the toolchain (not simply the latest
published tag). Two devDependencies have a newer major available upstream that is
**deliberately not** adopted yet. Future maintainers re-running `pnpm outdated` will
see these flagged and may be tempted to bump them — this ADR records why not to, and
what to check before doing so.

## Decision

**TypeScript stays on `^6.0.3` (not `7.x`).**

- `typescript-eslint` (both the meta package and `@typescript-eslint/eslint-plugin` /
  `parser`) declares a peer dependency of `typescript: '>=4.8.4 <6.1.0'`.
- TypeScript 7.x is the Go-based native rewrite; `typescript-eslint` does not support
  it yet.
- Re-check: `npm view typescript-eslint@latest peerDependencies` — bump once the range
  includes `7.x`.

**ESLint stays on `^9.39.5` (not `10.x`).**

- `eslint-plugin-react`, `eslint-plugin-jsx-a11y`, and `eslint-plugin-import` (all used
  in `eslint.config.cjs`) declare peer ranges that cap below ESLint 10.
- `@eslint/js` and `@eslint/eslintrc` must track the same ESLint 9.x line.
- Re-check: `npm view eslint-plugin-react@latest peerDependencies` (repeat for
  `eslint-plugin-jsx-a11y` and `eslint-plugin-import`) — bump ESLint once all three
  support `^10`.

**`@types/node` tracks the pinned Node major, not the newest published line.**

- Root `package.json` pins `engines.node: "^24.15.0"` (24.15 is the minimum for jsdom 31).
  `@types/node` should match that major (`^24`), not the newer `26.x` line that targets a
  Node major this template doesn't run.
- Re-check: move `@types/node` to a new major only after moving `engines.node` to it.

## Consequences

- `pnpm outdated` will always show `typescript`, `eslint`, `@eslint/js`, and
  `@types/node` as behind "Latest" — this is expected and does not indicate drift.
- `.github/dependabot.yml` ignores versions above these ceilings. When a ceiling lifts,
  remove its `ignore` entry too.
- Before bumping any of the four, verify the peer-dependency constraint above has
  moved, not just that a newer version exists.
