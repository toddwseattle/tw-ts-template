# Story: <Title>

<!--
  HOW TO USE THIS TEMPLATE
  ========================
  1. Copy this file to docs/agent/stories/<slug>.md
  2. Fill in all sections before writing any code
  3. Reference the file at the start of your AI session:
       > See docs/agent/stories/<slug>.md — implement the ACs listed there
  4. Check off ACs as they pass; update Out of scope if the story changes
  See docs/using-template/story-creation.md for the full guide.
-->

## Context

<!-- Why this story exists — the problem being solved or the product goal. -->

## Acceptance Criteria

<!--
  Each AC uses Given / When / Then:
    Given <precondition>, when <action>, then <observable result>
  Be specific — vague ACs produce vague implementations.
-->

- [ ] Given ..., when ..., then ...
- [ ] Given ..., when ..., then ...
- [ ] Given ..., when ..., then ...

## Out of scope

<!--
  List what this story explicitly does NOT cover.
  This is as important as the ACs — it prevents scope creep.
-->

- ...

## Technical notes

<!--
  Relevant constraints, package boundaries, patterns, types, or previous decisions.
  Reference the files an agent should read before starting.
  Example:
    - New types belong in `packages/shared-types/src/lib/<name>.ts`
    - See `docs/agent/architecture.md` for import boundaries
    - Do not add server-side session management — that's a separate story
-->

- ...

## Done criteria

- [ ] All ACs have passing tests (unit or e2e as appropriate)
- [ ] `pnpm verify` passes clean
- [ ] No `any` in new code; strict TypeScript
- [ ] Types added to `packages/shared-types` if shared across packages
- [ ] Error states are handled and tested
- [ ] Per-package `AGENTS.md` updated if new directories were created
- [ ] Story ACs are all checked off
