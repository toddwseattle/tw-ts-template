# Shared Types Workflow

Use when adding types, schemas, or pure utilities to `packages/shared-types/`.

## Rules

- **Zero Node built-ins.** This package must run in browser and Node. ESLint enforces this.
  Anything requiring `fs`, `path`, etc. belongs in `apps/cli/`.
- **No runtime deps except `zod`.** Keep the dependency footprint minimal.
- **Everything exported from `src/index.ts`.** Consumers import via `@tmpl/shared-types`.
- `tsconfig.json` has `"types": []` — `process`, `Buffer`, and `__dirname` are unavailable
  by design; TypeScript will error if you try to use them.

## Steps

1. Add types or schemas to `src/lib/<name>.ts`.
2. Export from `src/index.ts`.
3. Write tests in `src/lib/<name>.test.ts` — Vitest with `environment: 'node'`.
4. Run ESLint to confirm no Node built-ins slipped in:
   ```bash
   pnpm run lint -- packages/shared-types/src/
   ```
5. Before finishing: `pnpm --filter shared-types typecheck` → `pnpm --filter shared-types test`.

## When to Add Zod vs Plain Types

- Use Zod when the type needs runtime validation (API responses, user input, config files).
- Use plain TypeScript interfaces/types for purely structural types that are never validated at runtime.

## Impact of Breaking Changes

Changing a type in `shared-types` affects all consumers (`apps/web`, `apps/cli`).
After a type change:

1. `pnpm --filter shared-types build`
2. `pnpm run typecheck` (catches all breakages)
3. Fix consumers before opening a PR.
