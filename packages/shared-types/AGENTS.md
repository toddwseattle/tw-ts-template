# AGENTS.md — packages/shared-types

Types and Zod schemas shared by the apps. Runs in the browser and Node.

- `zod` is the only runtime dependency.
- Use a Zod schema for data that crosses a boundary (API, user input, config) and infer the
  type from it. Use a plain type when nothing is validated at runtime.
- Export everything through `src/index.ts`.
- `"types": []` in `tsconfig.json` is deliberate: `process` and `Buffer` shouldn't resolve.
- A changed type can break any consumer. Run `pnpm typecheck` from the root and fix consumers
  in the same PR.
