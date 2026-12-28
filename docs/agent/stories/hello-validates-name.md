# Story: Validate the name in `hello`

**Status:** Done

> A finished example. Delete it along with the sample command.

## Context

`cli hello ""` printed "Hello, !". The CLI also never used `packages/shared-types`, so nobody
noticed that importing a schema broke the built CLI. Validating the name with a shared schema
fixes the greeting and keeps that path tested.

## Acceptance criteria

- [x] Given no name, when `hello` runs, then it greets the world.
      **Proof:** `apps/cli/src/commands/hello.test.ts` — "greets the world when no name is given"
- [x] Given a name, when `hello Alice` runs, then it prints "Hello, Alice!".
      **Proof:** `apps/cli/src/commands/hello.test.ts` — "greets the given name"
- [x] Given an empty name, when `hello ""` runs, then it prints no greeting and reports "Name is
      required".
      **Proof:** `apps/cli/src/commands/hello.test.ts` — "rejects an empty name using the shared schema"
- [x] Given the built CLI, when the name is empty, then the process exits with status 1.
      **Proof:** `apps/cli/smoke/cli.mjs` — "hello rejects an empty name"

## Out of scope

- Limits on length or characters
- Translated greetings

## Notes

- Reuse the name rule from `ExampleSchema` instead of writing a second one.
- The last criterion needs the smoke test. Unit tests import from `src/`, so they pass even when
  the bundle can't start.
