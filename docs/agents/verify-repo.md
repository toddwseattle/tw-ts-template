# Verify Repo Workflow

Run this when asked to verify the repository, confirm a branch is ready, or prove all
checks pass before a PR.

## Primary Command

```bash
pnpm run verify
```

Runs in order: `lint` → `typecheck` → `build` → `test:coverage` → `test:smoke`. This is the
same command CI runs; CI also runs the Playwright suite as a separate job.

Build order matters: `shared-types` must build before `web` and `cli`.

## Failure Handling

- Fix the first real failure before re-running the full suite.
- Do not weaken types or skip tests to pass verification.
- If a type change originated in `shared-types`, rebuild that package first.

## Reporting

Summarize: command run, which packages passed/failed, specific error with file + line,
any files changed during verification. List warnings separately from failures.
