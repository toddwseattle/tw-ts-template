---
name: cleanup-hotspots
description: Behavior-preserving refactor of duplicated, tangled or oversized code, measured with jscpd and madge. Use when asked to clean up, reduce duplication, break up a large file or remove circular imports.
argument-hint: 'Optional: path to focus on, e.g. "apps/web/src/components"'
---

# Clean Up Hotspots

Behavior must not change. If you find a bug, report it instead of fixing it in the same change.

## 1. Measure

```bash
pnpm verify     # Must be green before you start
npx jscpd apps packages
npx madge --extensions ts,tsx --ts-config tsconfig.base.json --circular apps packages
git log --since='3 months ago' --name-only --format= -- apps packages | sort | uniq -c | sort -rn | head
```

The best targets are files that change often and are also duplicated, tangled or hard to follow.
Length alone isn't a reason to split a file.

## 2. Refactor

- Take one hotspot at a time and keep the tests green between steps.
- If the code you're about to move isn't tested, add tests that pin its current behavior first.
- Keep exported names and signatures, unless asked to change them.
- Extract something only when it has a clear name and purpose. Two similar blocks that change
  for different reasons should stay separate.
- Break an import cycle by moving the shared part to a lower-level module.

## 3. Report

Run `pnpm verify` and the measurements again. Give the before and after numbers, what moved
where, and anything you chose to leave alone.
