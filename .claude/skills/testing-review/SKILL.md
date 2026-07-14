---
name: testing-review
description: Audit test coverage and quality across all packages. Target 80% coverage. Uses coverage reports, jscpd, and madge to rank gaps by risk.
argument-hint: 'Optional: scope path or focus, e.g. "packages/shared-types" or "apps/web --review-only"'
---

# Testing Review

## Required References

Read before reviewing tests:

- `.github/test-instructions.md` — Vitest and Playwright patterns for this repo

## Commands

```bash
# Run coverage for all packages
pnpm -r test:coverage

# Targeted coverage
pnpm --filter web test:coverage
pnpm --filter cli test:coverage
pnpm --filter shared-types test:coverage

# Duplication analysis (install madge/jscpd if not present)
npx jscpd apps/web/src/
npx madge --extensions ts,tsx --circular apps/web/src/
```

## Workflow

### 1. Establish baseline

Run `pnpm -r test:coverage`. Compare each package against:

- **70%** — CI gate (must not drop below)
- **80%** — quality target

### 2. Rank hotspots

Priority order:

1. Branch coverage below 70% — missing error/edge-case paths
2. Functions below 80% — untested public API surface
3. Files >200 lines with low coverage
4. Files with circular dependencies (madge)
5. High duplication (jscpd clone blocks)

### 3. Audit test quality

For each hotspot, check:

- Error paths: empty input, null/undefined, rejected promises
- Boundary values: empty array, single item, max items
- For React components: loading, error, empty states; keyboard interactions
- For Node modules: mocked I/O, timer behavior, env variable handling

## Output Format

Report findings: `high` / `medium` / `low` severity.

For each finding:

- File path and current coverage %
- Specific missing cases
- Recommended test additions

After findings:

- Coverage summary vs. 70% gate and 80% target
- Commands run and pass/fail
- Implementation plan for highest-value additions

## Done Criteria

- All packages at or above 70% on all metrics
- Findings reported with concrete test recommendations
- If tests added: rerun coverage and report delta
