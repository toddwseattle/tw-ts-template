---
name: verify-repo
description: Full workspace verification — typecheck, build, and test all packages in dependency order. Run before any PR.
argument-hint: 'Optional: "quick" to skip build, "fix" to attempt auto-fixes on lint failures'
---

# Verify Repo

## Primary Command

```bash
pnpm run verify
```

This runs in order: `typecheck` → `build` → `test` (all packages).

## Manual Steps (if verify fails or for targeted checks)

```bash
# 1. Lint
pnpm run lint

# 2. Type-check all packages
pnpm run typecheck

# 3. Build in dependency order
pnpm --filter shared-types build
pnpm --filter web build
pnpm --filter cli build

# 4. Test all packages
pnpm -r test
```

## Failure Handling

- Fix the **first** real failure before re-running.
- If a package-specific command fails, rerun just that package:
  ```bash
  pnpm --filter <name> typecheck
  pnpm --filter <name> test
  ```
- Do not weaken TypeScript types or skip tests to make verification pass.
- If a type error comes from a shared-types change, rebuild shared-types first.

## Reporting

Summarize:

- Command run and exit code
- Which packages passed / failed
- Specific error if failed (file + line)
- Whether any files were changed during verification

## Done Criteria

- [ ] `pnpm run lint` passes (zero errors)
- [ ] `pnpm run typecheck` passes across all packages
- [ ] `pnpm run build` succeeds for all packages
- [ ] `pnpm -r test` passes (all tests green)
