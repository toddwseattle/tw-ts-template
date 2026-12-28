# Story: Rename the package scope with one command

**Status:** Done

## Context

Starting a project from this template meant finding and editing every use of the placeholder
scope by hand. It is easy to miss one, and the leftovers only show up later.

## Acceptance criteria

- [x] Given a valid scope, when `pnpm init-scope @name` runs, then no text file still uses the old
      one, whatever its type.
      **Proof:** `scripts/init-scope.test.mjs` — "renames every use of the scope"
- [x] Given the renamed repo, when lint, typecheck, tests, build and a frozen install run, then
      they all pass.
      **Proof:** `scripts/init-scope.test.mjs` — "the renamed repo passes its checks and builds"
- [x] Given a malformed scope, or one that a dependency or CSS rule uses, when it runs, then it
      exits with an error and changes nothing.
      **Proof:** `scripts/init-scope.test.mjs` — "refuses a bad scope, or one already in use, without
      changing anything"
- [x] Given the scope is already set, when it runs again, then it changes nothing.
      **Proof:** `scripts/init-scope.test.mjs` — "does nothing when run again with the same scope"
- [x] Given the install or formatting fails after the rename, when it exits, then it says which
      commands finish the job.
      **Proof:** `scripts/init-scope.test.mjs` — "says how to finish when a follow-up step fails"

## Out of scope

- Renaming the repo itself, or replacing the sample code
