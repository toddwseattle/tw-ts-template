# AGENTS.md — apps/web

Vite 8 SPA. React 19 + Tailwind CSS 4. Vitest (jsdom). Playwright e2e in `apps/web-e2e/`.

## Rules

- Functional components only. One per file. Named exports.
- No `any`. No class components. No prop-drilling beyond two levels.
- Tailwind CSS 4: classes only. No inline styles. `@import "tailwindcss"` in `index.css`.
- Shared types via `@tmpl/shared-types` — never import from `packages/` internal paths.
- Tests colocated: `Foo.tsx` → `Foo.test.tsx`. Use Testing Library role/label queries.
- Vitest environment is `jsdom`. Do not use `process` or Node APIs in this package.

## Commands

```bash
pnpm --filter web dev             # Dev server http://localhost:5173
pnpm --filter web test            # Vitest watch
pnpm --filter web test:coverage   # Coverage report
pnpm --filter web typecheck       # tsc --noEmit
pnpm --filter web build           # Production build
```

## Source Layout

```
src/
├── components/    One file per component
├── hooks/         Custom React hooks
├── services/      API calls — components never fetch directly
├── types/         App-local types (not shared across packages)
├── utilities/     Pure functions
├── data/          Mock/seed data
└── test/setup.ts  @testing-library/jest-dom setup
```
