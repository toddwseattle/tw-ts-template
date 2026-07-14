# AGENTS.md — packages/shared-types

Type: universal | Vitest env: node | Node built-ins: ❌ (ESLint enforces)

Pure TypeScript types and Zod schemas. No runtime deps except `zod`.
Used by `apps/web` and `apps/cli` — must run in browser and Node environments.

## Rules

- No Node built-ins (`fs`, `path`, `os`, `node:*`). ESLint will error immediately.
- `tsconfig.json` has `"types": []` — `process`, `Buffer`, `__dirname` are unavailable by design.
- Export everything from `src/index.ts`. Consumers import via `@tmpl/shared-types`.
- Breaking type changes affect all consumers — run `pnpm run typecheck` across the workspace.
- Use Zod for runtime-validated shapes. Use plain TS interfaces for structural types.

## Commands

```bash
pnpm --filter shared-types test          # Vitest
pnpm --filter shared-types test:coverage # Coverage
pnpm --filter shared-types build         # Build to dist/
pnpm --filter shared-types typecheck     # tsc --noEmit
```

## Impact of Changes

After a type change:

1. `pnpm --filter shared-types build`
2. `pnpm run typecheck` — catches all breakages across apps
3. Fix consumers in same PR as the type change
