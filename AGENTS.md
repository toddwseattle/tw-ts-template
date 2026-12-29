# AGENTS.md — tw-ts-template

The one full brief for every coding agent. Apps and packages with rules of their own
have a short `AGENTS.md`; read it before changing files there.

> **First use:** Only when creating a new project, run `pnpm install`, preview
> `pnpm init-scope @your-scope --dry-run`, then run it without `--dry-run`.
> Keep the placeholder when maintaining the template.

## Commands

```bash
pnpm check                         # While working: lint, boundaries, typecheck and unit tests
pnpm verify                        # Before you finish: the above plus build, coverage and smoke tests
pnpm verify:full                   # All CI checks, including Chromium and script tests
pnpm dev                           # Web app at http://localhost:5173
pnpm lint:fix                      # Fix lint and formatting in code
pnpm --filter <name> test          # One package; also typecheck, test:coverage
pnpm --filter <name> test <file>   # One test file
pnpm --filter web-e2e e2e          # Playwright; starts the dev server itself
```

## Done means

`pnpm verify` passes. CI also runs two slower suites: run `pnpm --filter web-e2e e2e` if you
changed `apps/web/` or a package it uses, and `pnpm test:scripts` if you changed `scripts/` or
shared configuration. If the work has a story, every acceptance criterion has a passing proof.
Report the commands you ran and their results.

If the same error survives three attempts to fix it, stop. Report the cause as far as you know
it and what you tried.

## Boundaries

- `apps/*` never import from each other. Shared code goes in `packages/`.
- `packages/*` run in the browser and Node unless created as `node-only` or `browser-only`.
  The generator records the `runtime` in package.json. `pnpm check:architecture` checks
  imports, compatible runtimes and cycles between workspaces.
- Import shared code as `@tmpl/<name>`, never by a path into `packages/`, and declare it in
  the consumer: `pnpm --filter <app> add @tmpl/<name>@workspace:*`.
- Loosening a `tsconfig`, or using `any` or `@ts-ignore`, needs an ADR in
  `docs/agent/decisions/`. An `eslint-disable` needs a comment saying why.

## Things that will surprise you

- **Don't bump TypeScript to 6.1+ or ESLint to 10+.** Plugin peer ranges cap both, even
  though `pnpm outdated` offers them. See
  [ADR 0002](docs/agent/decisions/0002-dependency-version-ceilings.md).
- After a dependency change, pnpm refuses to run scripts until you run `pnpm install`.
- Packages have no build step. They export TypeScript source, and each app bundles it.
- `apps/cli` bundles workspace packages and their dependencies. Only Node built-ins and the
  CLI's own `dependencies` are resolved at runtime.
- Tests use Vitest globals; don't import `describe`, `it` or `expect`.

## Stories

Write a story in `docs/agent/stories/` before building a feature or changing behavior in more
than one place; start from `_template.md`. Skip it for small fixes, refactors, docs and
dependency updates. Every acceptance criterion names the test or command that proves it. If the
scope changes, update the story in the same PR.

## Conventions

- Conventional Commits: `type(scope): summary`.
- Secrets go in `.env.local`, which is gitignored.
- Record significant decisions as a numbered ADR in `docs/agent/decisions/`.

## Procedures

Step-by-step guides live in `.claude/skills/<name>/SKILL.md`. They are plain Markdown, so any
agent can follow them: `add-library`, `add-astro-app`, `testing`, `cleanup-hotspots`.
