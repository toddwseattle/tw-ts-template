@AGENTS.md

## Claude Code

- When a story or a multi-file change is finished, have the `reviewer` agent check the diff
  before you open a PR. It hasn't seen your reasoning, so tell it which story applies.
- Do feature work in the main conversation, so one context covers the shared type, its
  consumers and their tests.
