# AGENTS.md — apps/web

Vite SPA: React 19, Tailwind CSS 4, Vitest with jsdom. Its e2e tests are in `apps/web-e2e/`.

- One component per file, named after it, with a named export.
- Components don't fetch. API calls go in `src/services/`.
- Suggested folders, created when first needed: `components/`, `hooks/`, `services/`,
  `utilities/`, `types/` (types used only by this app).
- Tailwind 4 is configured in CSS (`src/index.css`); there is no `tailwind.config`. Use
  classes, not inline styles.
- No `process` or other Node APIs. This code runs in the browser.
