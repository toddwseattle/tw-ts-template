# Web Feature Workflow

Use when building or modifying `apps/web/`.

## Source of Truth

`.github/copilot-instructions.md` — authoritative patterns for React, Tailwind, testing.

## Steps

1. Read the story spec in `docs/agent/stories/<slug>.md` before writing code.
2. Create or modify components in `src/components/`. One file per component.
3. Use named exports. Use `@tmpl/shared-types` for any shared data shapes.
4. Write colocated tests (`Foo.test.tsx` next to `Foo.tsx`). Follow `.github/test-instructions.md`.
5. Use Tailwind CSS 4 classes. No inline styles.
6. Before finishing: `pnpm --filter web lint` → `pnpm --filter web typecheck` → `pnpm --filter web test`.

## Guardrails

- No `any`. No class components. No prop-drilling beyond two levels.
- Components must not import directly from `packages/` internal paths — use the `@tmpl/*` alias.
- Do not disable ESLint rules without a comment explaining why.
