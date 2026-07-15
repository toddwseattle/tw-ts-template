# Architecture Guide

## System Layout

```
apps/
├── web/          Vite 8 SPA — React 19, Tailwind CSS 4
│   └── src/      components/ hooks/ services/ types/ utilities/ data/
├── web-e2e/      Playwright e2e for apps/web
└── cli/          Node CLI (yargs) — future backend seed
    └── src/      commands/ services/
packages/
└── shared-types/ Pure TS + Zod — no Node built-ins
    └── src/lib/
```

## Dependency Rules

| Consumer                | Can import from         | Cannot import from                  |
| ----------------------- | ----------------------- | ----------------------------------- |
| `apps/web`              | `packages/shared-types` | `apps/cli`, Node built-ins          |
| `apps/cli`              | `packages/shared-types` | `apps/web`                          |
| `packages/shared-types` | `zod` only              | Node built-ins, other apps/packages |

`apps/web` and `apps/cli` are siblings — they do not import from each other.
All shared logic that both need must live in `packages/`.

## Build Order

```
packages/shared-types → apps/web
                      → apps/cli
```

The root `pnpm run build` script enforces this sequence.

## Adding to the Workspace

- New shared library: use `.claude/skills/add-library`
- Astro site: use `.claude/skills/add-astro-app`
- New CLI command: add to `apps/cli/src/commands/`
- New app (non-Astro): copy `apps/web/` structure, add to root `build` script

## Renaming the `@tmpl` Scope

Replace all occurrences of `@tmpl` with your project scope:

- `tsconfig.base.json` → `paths`
- `packages/shared-types/package.json` → `name`
- `apps/web/package.json` and `apps/cli/package.json` → `dependencies`
- `apps/cli/vite.config.ts` → `external` function (the `@tmpl` check)
- `.github/copilot-instructions.md` → instructions text

## ADRs

| #    | Title                                    | Status   |
| ---- | ---------------------------------------- | -------- |
| 0001 | Template structure and toolchain choices | Accepted |
| 0002 | Dependency version ceilings              | Accepted |
