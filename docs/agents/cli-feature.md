# CLI Feature Workflow

Use when adding or modifying commands in `apps/cli/`.

## Structure

```
src/
├── main.ts          Entry point (shebang + import cli.ts)
├── cli.ts           yargs root — registers commands
└── commands/
    └── <verb>.ts    One file per command: exports CommandModule + pure handler functions
```

## Steps

1. Create `src/commands/<verb>.ts` with:
   - A `CommandModule` export for yargs registration
   - Pure handler functions (not using `process.argv` directly) that can be unit-tested
2. Register the command in `src/cli.ts`.
3. Write tests for pure functions in `<verb>.test.ts` — mock any I/O at the boundary.
4. Before finishing: `pnpm --filter cli typecheck` → `pnpm --filter cli test` → `pnpm --filter cli build`.

## Evolving to a Backend

When the CLI grows into a backend (Express, Hono, etc.):

- Keep CLI commands thin — delegate to service modules in `src/services/`
- Add a `src/server.ts` entry point for HTTP
- Update `vite.config.ts` build entry if needed
- Document the change in `docs/agent/decisions/` as an ADR

## Guardrails

- Commands can use Node built-ins (`fs`, `path`, etc.) — this is a Node-only app.
- Do not import from `apps/web/` or other apps. Shared types come from `@tmpl/shared-types`.
- Keep `main.ts` minimal — it's the shebang entry, not logic.
