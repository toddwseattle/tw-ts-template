# AGENTS.md — apps/cli

Node CLI (yargs). Vitest (node environment). Vite lib build → `dist/main.js`.
Potential future backend — keep commands thin; delegate to `src/services/` when logic grows.

## Rules

- Commands live in `src/commands/<verb>.ts`. Each exports a `CommandModule` + pure handler functions.
- Pure handler functions (no yargs coupling) are the unit-test target — test them directly.
- Node built-ins are allowed here (`fs`, `path`, `os`, etc.) — this is a Node-only app.
- Do not import from `apps/web/`. Shared types come from `@tmpl/shared-types`.
- Keep `src/main.ts` to the shebang + `import './cli.js'` — no logic.

## Commands

```bash
pnpm --filter cli build     # Build to dist/main.js
pnpm --filter cli dev       # Watch + rebuild
pnpm --filter cli start     # Run built CLI
pnpm --filter cli test      # Vitest (node env)
pnpm --filter cli typecheck # tsc --noEmit
```

## Evolving to a Backend

When adding HTTP (Express, Hono, etc.):

1. Add a `src/server.ts` entry point
2. Update `vite.config.ts` lib entry (or add a second entry)
3. Create `apps/api/` as a new workspace if backend and CLI diverge significantly
4. File an ADR in `docs/agent/decisions/`
