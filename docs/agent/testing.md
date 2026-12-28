# Testing Guide

Reference `.github/test-instructions.md` for code patterns. This file covers strategy.

## What to Test and Where

| Location                       | Test type                                | Runner     | Environment |
| ------------------------------ | ---------------------------------------- | ---------- | ----------- |
| `apps/web/src/**`              | Unit: components, hooks, pure utils      | Vitest     | jsdom       |
| `apps/web-e2e/src/**`          | e2e: routes, navigation, flows           | Playwright | Chromium    |
| `apps/cli/src/commands/**`     | Unit: pure handler functions             | Vitest     | node        |
| `apps/cli/smoke/**`            | Smoke: runs the built `dist/main.js`     | node:test  | node        |
| `packages/shared-types/src/**` | Unit: schema validation, pure transforms | Vitest     | node        |

## Coverage Targets

| Threshold | Meaning                                                          |
| --------- | ---------------------------------------------------------------- |
| 70%       | CI gate — PRs fail if below                                      |
| 80%       | Quality target — aim for this; `testing-review` skill flags gaps |

## Test Naming Convention

Mirror acceptance criteria where they exist:

```ts
it('rejects empty name in ExampleSchema', ...)
it('renders loading state while fetching', ...)
it('navigates to /about when About link is clicked', ...)
```

## Mocking Strategy

- Node I/O (`fs`, network): mock at the module boundary with `vi.mock()`
- Time: `vi.useFakeTimers()` — reset in `afterEach`
- External APIs: mock the service module, not the HTTP layer
- Never mock `@tmpl/*` packages in unit tests — use the real implementation

## When to Use Playwright vs Vitest

Use **Playwright** for:

- Full page renders and navigation
- Routes that require a built Astro/Vite output
- Flows that span multiple pages

Use **Vitest** for:

- Component rendering and interaction (jsdom is fast)
- Pure function logic
- Error and boundary cases that are awkward to trigger in a browser

## Firestore / Backend (when added)

Use emulators for integration tests. Never connect to production from tests.
Mock Firestore at the service module boundary for unit tests.
