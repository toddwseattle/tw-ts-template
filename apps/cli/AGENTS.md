# AGENTS.md — apps/cli

Node CLI built with yargs, bundled by Vite to `dist/main.js`. Node built-ins are fine here.

- One command per file in `src/commands/<verb>.ts`, exporting a `CommandModule` and the pure
  functions it calls. Register it in `src/cli.ts`.
- Keep handlers thin. Move growing logic to `src/services/`.
- Validate input in the handler with a schema from `@tmpl/shared-types`; see `hello.ts`.
- `src/main.ts` stays a shebang plus one import.
- Unit tests import from `src/`, so they can't catch a broken bundle. Cover new commands in
  `smoke/cli.mjs`, which runs the built file (`pnpm build && pnpm test:smoke`).

To grow this into a backend, add `src/server.ts` as a second Vite entry, or create
`apps/api/`. Record the choice as an ADR.
