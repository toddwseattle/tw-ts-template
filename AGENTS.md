# AGENTS.md — tw-ts-template

The one full brief for every coding agent. Apps and packages with rules of their own
have a short `AGENTS.md`; read it before changing files there.

> **First use:** rename the `@tmpl` scope
> ([how](docs/using-template/getting-started.md#2-rename-the-tmpl-scope)), then delete this
> notice.

## Commands

```bash
pnpm verify                        # The CI gate: lint, typecheck, build, coverage, CLI smoke
pnpm dev                           # Web app at http://localhost:5173
pnpm lint:fix                      # Fix lint and formatting in code
pnpm --filter <name> test          # One package; also typecheck, test:coverage
pnpm --filter <name> test <file>   # One test file
pnpm --filter web-e2e e2e          # Playwright; starts the dev server itself
```

## Done means

`pnpm verify` passes. If you changed what a user sees in the web app, the e2e suite passes
too. If the work has a story in `docs/agent/stories/`, every acceptance criterion is met.
Report the commands you ran and their results.

## Boundaries

- `apps/*` never import from each other. Shared code goes in `packages/`.
- `packages/*` run in the browser and Node unless created as `node-only` or `browser-only`.
  ESLint blocks Node built-ins in all but `node-only` packages.
- Import shared code as `@tmpl/<name>`, never by a path into `packages/`, and declare it in
  the consumer: `pnpm --filter <app> add @tmpl/<name>@workspace:*`.
- Loosening a `tsconfig`, or using `any` or `@ts-ignore`, needs an ADR in
  `docs/agent/decisions/`. An `eslint-disable` needs a comment saying why.

## Things that will surprise you

- **Don't bump TypeScript to 6.1+ or ESLint to 10+.** Plugin peer ranges cap both, even
  though `pnpm outdated` offers them. See
  [ADR 0002](docs/agent/decisions/0002-dependency-version-ceilings.md).
- Packages have no build step. They export TypeScript source, and each app bundles it.
- `apps/cli` bundles workspace packages and their dependencies. Only Node built-ins and the
  CLI's own `dependencies` are resolved at runtime.
- Tests use Vitest globals; don't import `describe`, `it` or `expect`.

## Conventions

- Conventional Commits: `type(scope): summary`.
- Secrets go in `.env.local`, which is gitignored.
- Record significant decisions as a numbered ADR in `docs/agent/decisions/`.

## Procedures

Step-by-step guides live in `.claude/skills/<name>/SKILL.md`. They are plain Markdown, so any
agent can follow them: `add-library`, `add-astro-app`, `testing`, `cleanup-hotspots`.
