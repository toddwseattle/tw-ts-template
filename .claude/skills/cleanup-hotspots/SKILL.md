---
name: cleanup-hotspots
description: Behavior-preserving refactor pass on hotspot files. Uses jscpd for duplication and madge for dependency analysis.
argument-hint: 'Optional: scope path(s), e.g. "apps/web/src/components" or "packages/shared-types"'
---

# Cleanup Hotspots

## When to Use

- Refactoring a module identified as high-complexity or high-churn
- Reducing duplication across components or utilities
- Removing circular dependencies flagged by madge
- Decomposing large files (>200 lines) before adding features

## Commands

Run in this order:

```bash
# 1. Establish baseline — tests must be green before touching anything
pnpm run test

# 2. Find duplication
npx jscpd apps/web/src/
npx jscpd packages/

# 3. Dependency graph
npx madge --extensions ts,tsx --circular apps/web/src/
npx madge --extensions ts,tsx apps/web/src/ --image /tmp/dep-graph.svg

# 4. Coverage baseline
pnpm --filter <scope> test:coverage
```

## Refactor Checklist

### Safety first

- Tests green before any change
- Refactor incrementally — one hotspot at a time
- Preserve public API shapes unless explicitly asked to change them

### DRY

- Extract repeated branching, mapping, or formatting into shared utilities
- Prefer pure functions with table-driven tests
- Re-run `npx jscpd` after each fix to measure improvement

### shared-types boundary

- Anything moved to `packages/shared-types` must not use Node built-ins
- Run `eslint packages/shared-types/src` after any move

### Large file decomposition (>200 lines)

- Split by responsibility: data fetching, presentation, pure helpers
- Maintain original exports to avoid breaking consumers
- Add tests for each extracted unit before deleting original

### Circular dependency rule

- Zero new circular dependencies permitted
- Fix by extracting shared types to a lower-level module or `packages/`

## Output Format

Report findings: `high` / `medium` / `low`.

For each finding:

- File path, issue type, severity
- Concrete fix recommendation

After fixes:

- Before/after jscpd and madge metrics
- Commands run and pass/fail
- Residual risks

## Done Criteria

- [ ] `pnpm run test` passes (no regressions)
- [ ] `pnpm run typecheck` passes
- [ ] `npx jscpd` shows improvement or is explicitly justified
- [ ] `npx madge --circular` reports no new cycles
- [ ] No `packages/` file imports Node built-ins
