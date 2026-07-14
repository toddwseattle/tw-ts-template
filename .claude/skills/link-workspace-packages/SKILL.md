---
name: link-workspace-packages
description: Add a dependency between workspace packages using pnpm workspace protocol. Use when an app or package needs to import from another workspace package.
argument-hint: 'Required: consumer and provider. Example: "web needs shared-utils" or "cli needs @tmpl/shared-utils"'
---

# Link Workspace Packages

## When to Use

- You just ran `add-library` and need to wire it into an app
- An import from `@tmpl/*` is failing with "cannot find module"
- You need to add a new workspace dependency between packages

## Detect Consumer and Provider

- **Consumer**: the package doing the importing (e.g. `apps/web`)
- **Provider**: the package being imported (e.g. `packages/shared-utils`)

## Steps

### 1. Add the workspace dependency

From the repo root:

```bash
pnpm --filter <consumer-name> add @tmpl/<provider-name>@workspace:*
```

This updates the consumer's `package.json` and runs `pnpm install`.

Manual alternative — add to consumer's `package.json`:

```json
"dependencies": {
  "@tmpl/<provider-name>": "workspace:*"
}
```

Then: `pnpm install`

### 2. Verify the path alias exists in `tsconfig.base.json`

Open `tsconfig.base.json` and confirm:

```json
"@tmpl/<provider-name>": ["./packages/<provider-name>/src/index.ts"]
```

If missing, add it (this is normally done by the `add-library` skill).

### 3. Verify the import works

In the consumer, add a test import:

```ts
import { SomeType } from '@tmpl/<provider-name>';
```

Run:

```bash
pnpm --filter <consumer-name> typecheck
```

### 4. Update build order if needed

If the root `build` script doesn't already build the provider before the consumer,
update `package.json` scripts:

```json
"build": "pnpm --filter shared-types build && pnpm --filter shared-utils build && pnpm --filter web build && pnpm --filter cli build"
```

## Common Errors

| Error                              | Fix                                                               |
| ---------------------------------- | ----------------------------------------------------------------- |
| `Cannot find module '@tmpl/...'`   | Run `pnpm install`; check path alias in `tsconfig.base.json`      |
| `TS2307: Cannot find module`       | Path alias missing from `tsconfig.base.json`                      |
| `ERR_PNPM_WORKSPACE_PKG_NOT_FOUND` | Provider `package.json` `name` field doesn't match `@tmpl/<name>` |

## Done Criteria

- [ ] Consumer `package.json` lists the provider under `dependencies`
- [ ] `pnpm install` succeeded
- [ ] `pnpm --filter <consumer-name> typecheck` passes
- [ ] Import resolves without module-not-found errors
