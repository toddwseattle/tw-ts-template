# How the Agent Setup Works

The reasoning is in [ADR 0003](../agent/decisions/0003-agent-instructions.md).

| Path                                       | Purpose                                                            |
| ------------------------------------------ | ------------------------------------------------------------------ |
| `AGENTS.md`                                | The one full brief, for every coding agent                         |
| `apps/*/AGENTS.md`, `packages/*/AGENTS.md` | Rules for one app or package                                       |
| `CLAUDE.md` (root and each package)        | Imports the `AGENTS.md` beside it; the root adds Claude-only notes |
| `.github/copilot-instructions.md`          | Points GitHub Copilot to `AGENTS.md`                               |
| `.claude/skills/`                          | Step-by-step procedures                                            |
| `.agents/skills/`                          | Links to the same procedures for Codex                             |
| `.claude/agents/reviewer.md`               | Independent review of a finished change                            |
| `.claude/settings.json`                    | Pre-approved commands, protected files and hooks                   |
| `.claude/hooks/`                           | Scripts the hooks run, with tests (`pnpm test:hooks`)              |
| `docs/agent/stories/`                      | Story specs: what to build and how it will be judged               |
| `docs/agent/decisions/`                    | ADRs: why things are the way they are                              |

## Using it

Ask for what you want in plain language. Claude Code picks a skill from its description, or you
can name one:

```
> Implement docs/agent/stories/export-csv.md
> Create a db-client package for our Postgres code       (add-library)
> Add a marketing site                                   (add-astro-app)
> The login e2e test is flaky, find out why              (testing)
> Reduce the duplication in apps/web/src/components      (cleanup-hotspots)
> Have the reviewer agent check this against the story
```

## What runs automatically in Claude Code

- **Routine checks don't ask.** `pnpm verify` and the lint, typecheck, build and test commands
  are pre-approved once you trust the folder. Rules match the exact command, because extra
  arguments can write or delete files. Add new packages to the list in `.claude/settings.json`.
- **Local secrets are off limits.** Claude can't open `.env`, `.env.local` or `.env.*.local`.
  This covers its file tools and common shell commands, not a script that opens the file.
- **Edited files are formatted** with Prettier.
- **Code is checked before Claude finishes.** If code has uncommitted changes, lint and
  typecheck run, and Claude gets one chance to fix any errors.
- **The reviewer can't easily change your work.** A hook blocks commits, pushes, checkouts,
  installs and in-place edits. It guards against mistakes; it isn't a sandbox.

## Changing it

- **A rule for everything:** root `AGENTS.md`. **For one package:** that package's `AGENTS.md`.
- **A rule that must always hold:** enforce it with lint, types, tests or CI.
- **An agent keeps getting something wrong:** add one specific line. If it still happens, turn
  the line into a check.
- **A line nobody would miss:** delete it. Every line is read in every session.
- **A new skill:** add `.claude/skills/<name>/SKILL.md` with a `name` and a `description` that
  says when to use it. Link the directory into `.agents/skills/` and list it in `AGENTS.md`.
  For example, run `ln -s ../../.claude/skills/my-skill .agents/skills/my-skill`. Use a
  checkout with Git symlinks enabled for Codex discovery. The originals remain readable
  in `.claude/skills/` on systems without symlink support.

Use the [evaluation scenarios](../../evals/README.md) to compare an instruction change
across fresh worktrees.
