---
name: playwright-cli
description: Playwright e2e test patterns, debugging, and coverage for apps/web-e2e (and any future <name>-e2e projects).
argument-hint: 'Optional: test file or scenario, e.g. "auth flow" or "src/checkout.spec.ts"'
---

# Playwright CLI

## Project Structure

```
apps/web-e2e/
├── src/               # *.spec.ts test files
├── playwright.config.ts
└── package.json
```

Run commands from the repo root:

```bash
pnpm --filter web-e2e e2e          # Run all tests
pnpm --filter web-e2e e2e:ui       # Interactive Playwright UI
pnpm --filter web-e2e e2e:report   # Show last HTML report
```

Or from `apps/web-e2e/`:

```bash
npx playwright test                         # All tests
npx playwright test src/app.spec.ts         # Single file
npx playwright test --headed                # Visible browser
npx playwright test --debug                 # Pause on each step
npx playwright codegen http://localhost:5173 # Record new test
```

## Writing Tests

Prefer durable locators in this order:

1. `getByRole('button', { name: /save/i })`
2. `getByLabel('Email address')`
3. `getByText('Sign in')`
4. `getByTestId('submit-btn')` — last resort; add `data-testid` only when above don't work

```ts
import { expect, test } from '@playwright/test';

test('user can submit the form', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Name').fill('Alice');
  await page.getByRole('button', { name: /submit/i }).click();
  await expect(page.getByRole('status')).toContainText('Submitted');
});
```

## Debugging Failures

```bash
# Show traces from last run
npx playwright show-trace test-results/<test>/trace.zip

# Screenshot on failure (already configured in CI via trace: 'on-first-retry')
# Run with video
npx playwright test --video=on
```

## CI Considerations

- `playwright.config.ts` sets `retries: 2` in CI
- `webServer` auto-starts `pnpm --filter web dev` if not already running
- Set `PLAYWRIGHT_BASE_URL` to point at a pre-built preview server in CI:
  ```yaml
  - run: pnpm --filter web build && pnpm --filter web preview &
  - run: pnpm --filter web-e2e e2e
    env:
      PLAYWRIGHT_BASE_URL: http://localhost:4173
  ```

## Adding a New e2e Project

Use the `add-astro-app` skill — it creates the paired `<name>-e2e/` project automatically.
For a standalone e2e project, copy `apps/web-e2e/` structure and update:

- `playwright.config.ts` — `webServer.command`, `baseURL`, `testDir`
- `package.json` — `name`

## Done Criteria

- [ ] `pnpm --filter web-e2e e2e` exits 0
- [ ] Tests use role/label/text locators (no raw CSS selectors)
- [ ] CI config starts dev server before running tests
