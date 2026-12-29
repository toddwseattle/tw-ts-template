---
name: testing
description: Write, debug or audit tests in this repo, covering Vitest unit tests, Playwright e2e, the CLI smoke test and the coverage gate. Use when adding tests, chasing a failing or flaky test, or looking for coverage gaps.
argument-hint: 'Optional: a file, package or goal, e.g. "apps/cli", "login flow e2e" or "audit coverage"'
---

# Testing

## Where a test goes

| What you're proving                      | Where                                  |
| ---------------------------------------- | -------------------------------------- |
| Logic, a schema, a component's behavior  | `Foo.test.ts(x)` next to `Foo.ts(x)`   |
| Navigation, or a flow across pages       | `apps/web-e2e/src/*.spec.ts`           |
| The built CLI starts and a command works | `apps/cli/smoke/cli.mjs` (`node:test`) |

Use the cheapest level that would really fail if the behavior broke.

## Rules for this repo

- Vitest globals are on: don't import `describe`, `it`, `expect` or `vi`.
- `apps/web`, Astro apps and `browser-only` packages run in jsdom; everything else runs in Node.
- Never mock `@tmpl/*` packages. Use the real schema.
- Mock at the service module or I/O boundary, not the HTTP layer.
- Find elements by role, then label, then text. Use `data-testid` only when those can't work.
- Test a yargs command by parsing real arguments, as `hello.test.ts` does. Keep its `run`
  helper `async`: yargs throws synchronously when a handler does.
- When a story has acceptance criteria, name the test after the criterion it proves.

## Coverage

`pnpm test:coverage` enforces 70% in every package and counts files that have no tests.
Aim for 80%, but don't add tests that only raise the number. Never lower the threshold or
extend `exclude` to pass.

To audit, run it, then rank gaps by risk: untested error paths and boundary values in logic
come before simple rendering. Report each gap with its file, the missing case and the test you
would add.

## e2e

```bash
pnpm --filter web-e2e e2e                         # All specs
pnpm --filter web-e2e e2e src/app.spec.ts         # One file
pnpm --filter web-e2e e2e --trace on              # Record a trace for a failure
pnpm --filter web-e2e exec playwright show-trace <trace.zip>
pnpm --filter web-e2e exec playwright install chromium   # First run on a new machine
```

Playwright starts its own Vite on a worktree-specific port. Set `PLAYWRIGHT_BASE_URL` to
run against an existing server instead, such as the URL from `pnpm --filter web preview`
after a build. Failed tests keep traces and screenshots in `apps/web-e2e/test-results/`.

Wait on what the user would see (`await expect(locator).toBeVisible()`), never on a timer. If a
test only passes on retry, find the race; a retry isn't a fix.
