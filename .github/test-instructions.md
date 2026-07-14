# Test Instructions — tw-ts-template

Reference for Vitest and Playwright patterns. All agents should read this before
writing or modifying tests.

---

## Vitest — General

Globals are enabled (`globals: true`) — no need to import `describe`, `it`, `expect`, `vi`.

```ts
describe('myFunction', () => {
  it('handles the happy path', () => {
    expect(myFunction('input')).toBe('expected');
  });

  it('handles empty input', () => {
    expect(myFunction('')).toBeNull();
  });
});
```

---

## Vitest — React Components (apps/web, environment: jsdom)

Use `@testing-library/react`. Query by role first, then label, then text.

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('renders the label', () => {
    render(<MyComponent label="Save" />);
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<MyComponent label="Save" onClick={handleClick} />);
    await user.click(screen.getByRole('button', { name: /save/i }));
    expect(handleClick).toHaveBeenCalledOnce();
  });
});
```

Setup file (`src/test/setup.ts`):

```ts
import '@testing-library/jest-dom';
```

---

## Vitest — Node modules (apps/cli, packages/*, environment: node)

Test pure functions directly. Mock I/O at the boundary.

```ts
import { vi } from 'vitest';
import { processData } from './processData';

vi.mock('node:fs/promises', () => ({
  readFile: vi.fn().mockResolvedValue('{"key":"value"}'),
}));

describe('processData', () => {
  it('parses JSON correctly', async () => {
    const result = await processData('/fake/path.json');
    expect(result).toEqual({ key: 'value' });
  });

  it('throws on invalid JSON', async () => {
    vi.mocked(readFile).mockResolvedValue('not-json');
    await expect(processData('/fake/path.json')).rejects.toThrow(SyntaxError);
  });
});
```

---

## Vitest — Coverage

Run: `pnpm --filter <package> test:coverage`

Thresholds (all packages):

- statements: 70% (CI gate)
- branches: 70%
- functions: 70%
- lines: 70%

Aspirational target: 80% (checked by `testing-review` skill).

---

## Playwright — e2e (apps/web-e2e)

Tests live in `apps/web-e2e/src/*.spec.ts`.
Base URL: `http://localhost:5173` (dev) or `http://localhost:4173` (preview).

```ts
import { test, expect } from '@playwright/test';

test('homepage renders heading', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('navigation links work', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /about/i }).click();
  await expect(page).toHaveURL(/\/about/);
});
```

Run: `pnpm --filter web-e2e e2e`
Interactive: `pnpm --filter web-e2e e2e:ui`

Prefer `getByRole`, `getByLabel`, `getByText` over CSS selectors.
Add `data-testid` only when semantic queries are not stable.
