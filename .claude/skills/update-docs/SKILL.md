---
name: update-docs
description: Audit and update documentation after significant changes. Checks CLAUDE.md, AGENTS.md, copilot-instructions, skills, and docs/agent/ for stale references.
argument-hint: 'Optional: scope ("agent-docs", "README", "skills") or a specific concern'
---

# Update Docs

## When to Use

- After adding a new package (`add-library` or `add-astro-app` skill was run)
- After a refactor that changes directory structure or architectural boundaries
- After removing or renaming a skill, agent, or workflow
- Periodically as hygiene (every 10 commits or end of sprint)

## Review Checklist

### 1. `CLAUDE.md`

- [ ] Skills table lists all current `/.claude/skills/*/SKILL.md` files
- [ ] Sub-agents table lists all current `/.claude/agents/*.md` files
- [ ] Commands section matches root `package.json` scripts
- [ ] Architecture tree matches actual workspace layout

### 2. `AGENTS.md`

- [ ] Sub-agents table is current
- [ ] Stack table reflects current versions
- [ ] Hard rules are still accurate
- [ ] Workspace layout matches reality

### 3. `.github/copilot-instructions.md`

- [ ] Workspace layout matches actual directories
- [ ] Stack versions are current
- [ ] Rules reference files that still exist
- [ ] `@tmpl` replaced with actual scope (if project is past template setup)

### 4. `/.claude/skills/` files

- [ ] Each skill references files and commands that exist
- [ ] `argument-hint` examples are current
- [ ] Done criteria commands still work

### 5. `docs/agent/architecture.md`

- [ ] Package list matches `packages/` and `apps/`
- [ ] Dependency rules are current
- [ ] Ownership map is up to date

## Procedure

1. List current workspace layout:

   ```bash
   ls apps/ packages/
   ls .claude/agents/ .claude/skills/
   cat package.json | grep '"scripts"' -A 20
   ```

2. Identify staleness — references to files, commands, or paths that no longer exist.

3. Update in order of authority:
   1. `.github/copilot-instructions.md`
   2. `CLAUDE.md` and `AGENTS.md`
   3. `.claude/skills/` and `.claude/agents/`
   4. `docs/agent/`

4. Validate:
   ```bash
   pnpm run lint
   pnpm run typecheck
   ```

## Done Criteria

- No doc references a path that doesn't exist in the workspace
- All skills in `CLAUDE.md` have a corresponding `SKILL.md` on disk
- `pnpm run lint` passes after changes
