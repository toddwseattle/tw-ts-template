---
name: commit-code
description: Stage and commit changes using Conventional Commits. Checks status, summarizes changes, proposes split if needed, drafts messages.
argument-hint: 'Optional: scope or issue ID, e.g. "web" or "issue: 42"'
---

# Commit Code

## Procedure

1. **Check status**

   ```bash
   git status -sb
   git diff --stat
   ```

2. **Summarize changes** — bullet list, max 60 lines.

3. **Decide whether to split**
   - More than 10 files or 1000 lines changed → propose split by logical concern
   - Changes span unrelated areas (e.g. schema change + UI fix) → separate commits
   - Ask before splitting

4. **Review new files** — flag anything that looks like a secret (`.env`, API key in name)
   and suggest adding to `.gitignore` instead of staging.

5. **Stage intentionally**

   ```bash
   git add <specific-files>
   ```

   Never `git add -A` without reviewing untracked files first.

6. **Draft commit messages** — Conventional Commits format:

   ```
   type(scope): short summary (≤72 chars)
   ```

   Allowed types: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `build`, `ci`, `perf`

   Propose 3 options ranked by fit.

7. **Confirm before committing** — show chosen message, ask for approval.

## Examples

```
feat(web): add user profile page with avatar upload
fix(shared-types): reject empty strings in ExampleSchema
test(cli): add boundary cases for greet command
chore: upgrade vitest to 4.2.0
```

## Done Criteria

- No secrets staged
- Commit message follows Conventional Commits
- `git log --oneline -3` confirms the commit landed
