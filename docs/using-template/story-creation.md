# Story Creation

Story specs give AI assistants (and human collaborators) a shared definition of done before
any code is written. They prevent scope creep, anchor reviews, and make it clear when a
feature is actually finished.

## Where stories live

```
docs/agent/stories/
├── _template.md          Copy this to start a new story
├── <slug>.md             One file per feature or user story
└── ...
```

Story slugs are lowercase kebab-case and describe the feature:
`user-login.md`, `export-csv.md`, `add-webhook-endpoint.md`

## The story file format

Each story has five sections:

```markdown
# Story: <Title>

## Context

Why this exists — the problem being solved or the product goal.

## Acceptance Criteria

- [ ] Given <precondition>, when <action>, then <result>
- [ ] Given ..., when ..., then ...

## Out of scope

What this story explicitly does NOT cover (prevents scope creep).

## Technical notes

Architecture constraints, package boundaries, patterns to follow.

## Done criteria

What "done" means across all layers (tests, types, docs).
```

## Writing acceptance criteria

Each AC uses the **Given / When / Then** pattern:

- **Given** — the starting state or precondition
- **When** — the action the user or system takes
- **Then** — the observable result

Examples:

```
- [ ] Given a user is on the login page, when they submit valid credentials,
      then they are redirected to the dashboard
- [ ] Given a user is on the login page, when they submit an invalid password,
      then an inline error message appears below the password field
- [ ] Given a session expires, when the user navigates to a protected route,
      then they are redirected to the login page with a "session expired" notice
```

Be specific. Vague ACs ("login works") produce vague implementations and vague reviews.

## The spec-first workflow

1. **Create the story file** from `_template.md`
2. **Fill in ACs** — enough to describe the happy path and the two most important edge cases
3. **Share with your AI assistant** — paste or reference the story file at the start of the
   session:
   ```
   > See docs/agent/stories/user-login.md — implement the ACs listed there
   ```
4. **Let the AI implement** — the ACs serve as the agent's done checklist
5. **Review against ACs** — each one should map to a test or observable behavior
6. **Check off ACs** as they pass — both in the story file and in PR review

## What to put in Technical notes

This section bridges product requirements and implementation constraints:

```markdown
## Technical notes

- Auth token storage: use `sessionStorage`, not `localStorage` (compliance requirement)
- Error messages: use `packages/shared-types` `AuthError` type
- Tests: unit test the `validateCredentials` service function directly; e2e test the
  full flow in `apps/web-e2e/src/login.spec.ts`
- Do not add server-side session management — that's a separate story
```

## What to put in Done criteria

Done criteria are the final checklist before the story is merged:

```markdown
## Done criteria

- [ ] All ACs have passing tests (unit or e2e)
- [ ] `pnpm verify` passes clean
- [ ] Types in `shared-types` are updated if new shapes were added
- [ ] Error states are handled and tested
- [ ] No `any` in new code
- [ ] `AGENTS.md` updated if the change adds a rule an agent couldn't infer
```

The `reviewer` agent checks a finished change against the story's acceptance criteria.

## Example: a complete story

```markdown
# Story: Greet command

## Context

The CLI needs a demo command to prove the build and test pipeline works end-to-end.

## Acceptance Criteria

- [ ] Given the CLI is built, when `node dist/main.js hello`, then it prints "Hello, world!"
- [ ] Given the CLI is built, when `node dist/main.js hello Alice`, then it prints "Hello, Alice!"
- [ ] Given `--help` is passed, then usage info is shown

## Out of scope

Localization, persistent greeting history, API calls.

## Technical notes

- Command lives in `apps/cli/src/commands/hello.ts`
- Export a pure `greet(name: string): string` function for unit testing
- The yargs `CommandModule` handler calls `greet()` and `console.log()`s the result

## Done criteria

- [ ] `greet()` unit tests pass
- [ ] `pnpm --filter cli build && node apps/cli/dist/main.js hello Alice` works
- [ ] `pnpm verify` passes
```

## Tips for working with AI assistants

- **One story per session** — keeps context focused; the agent knows what done looks like
- **Reference the file, don't paste** — `> See docs/agent/stories/export-csv.md` is enough
- **Update the story when scope changes** — if you add an AC mid-session, update the file
  so it remains the source of truth
- **Use the story in PR description** — paste the ACs as the review checklist
