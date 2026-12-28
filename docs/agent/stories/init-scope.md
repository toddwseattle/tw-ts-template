# Story: Rename the package scope with one command

**Status:** Done

## Context

Starting a project from this template meant finding and editing every use of the placeholder
scope by hand. It is easy to miss one, and the leftovers only show up later.

## Acceptance criteria

- [x] Given a valid scope, when `pnpm init-scope @name` runs, then no file still uses the old one.
      **Proof:** `scripts/init-scope.test.mjs` — "renames every use of the scope"
- [x] Given the renamed repo, when lint, typecheck, tests, build and a frozen install run, then
      they all pass.
      **Proof:** `scripts/init-scope.test.mjs` — "the renamed repo passes its checks and builds"
- [x] Given a malformed scope, or one that a dependency uses, when it runs, then it exits with an
      error and changes nothing.
      **Proof:** `scripts/init-scope.test.mjs` — "refuses a bad scope, or one that a dependency
      uses, without changing anything"
- [x] Given the scope is already set, when it runs again, then it changes nothing.
      **Proof:** `scripts/init-scope.test.mjs` — "does nothing when run again with the same scope"

## Out of scope

- Renaming the repo itself, or replacing the sample code
