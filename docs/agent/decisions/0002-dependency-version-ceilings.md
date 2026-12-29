# ADR 0002 — Dependency Version Ceilings

**Status:** Accepted
**Date:** 2026-07-14, reviewed 2026-12-29

## Context

As a template repository, all workspace dependencies were audited and bumped to the
latest version compatible with the rest of the toolchain (not simply the latest
published tag). Two devDependencies have a newer major available upstream that is
**deliberately not** adopted yet. Future maintainers re-running `pnpm outdated` will
see these flagged and may be tempted to bump them — this ADR records why not to, and
what to check before doing so.

## Decision

**TypeScript stays on the 6.0 line.**

- `typescript-eslint` (both the meta package and `@typescript-eslint/eslint-plugin` /
  `parser`) declares a peer dependency of `typescript: '>=4.8.4 <6.1.0'`.
- TypeScript 7.x is the Go-based native rewrite; `typescript-eslint` does not support
  it yet.
- Re-check: `npm view typescript-eslint@latest peerDependencies` — bump once the range
  includes `7.x`.

**ESLint stays on the 9.x line.**

- ESLint 9 is deprecated. Its replacement is blocked by peer ranges in
  `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and `eslint-plugin-import`.
- Keep `@eslint/js` on the same major as ESLint. Verify the full workspace with
  `pnpm install --frozen-lockfile --strict-peer-dependencies` and `pnpm verify:full`.
- Re-check: `npm view eslint-plugin-react@latest peerDependencies` (repeat for
  `eslint-plugin-jsx-a11y` and `eslint-plugin-import`) — bump ESLint once all three
  support `^10`.

**`@types/node` tracks the pinned Node major, not the newest published line.**

- The default runtime is Node 26 LTS. Keep `.nvmrc`, `engines.node`, `@types/node`,
  the CLI build target and the Dependabot ceiling aligned.
- Re-check: move `@types/node` to a new major only after moving `engines.node` to it.

## Consequences

- `pnpm outdated` may show `typescript`, `eslint`, `@eslint/js`, and
  possibly `@types/node` behind the latest releases when the major versions diverge.
- `.github/dependabot.yml` ignores versions above these ceilings. When a ceiling lifts,
  remove its `ignore` entry too.
- Before bumping any of the four, verify the peer-dependency constraint above has
  moved, not just that a newer version exists.
