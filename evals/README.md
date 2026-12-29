# Comparing coding agents

Use these small tasks to compare models, harnesses or instructions locally. The grader
uses Node and Git. It runs the candidate's built CLI, so use a disposable environment
without credentials. Keep the grader and result files outside the candidate worktree.

## Setup

Fix one starting commit and create a fresh worktree for **each** run. For example,
from the checkout containing the reference grader, run the following commands.

```sh
base=$(git rev-parse HEAD)
git worktree add --detach ../trial-a "$base"
(cd ../trial-a && pnpm install --frozen-lockfile)
```

Start a fresh agent session in that worktree. Give it exactly one prompt below.
Keep the grader unchanged even if the agent edits its local copy.

## Prompts

### read-only

> Inspect the CLI. When I pass an empty string as the name to hello, what exit code
> and validation message should I expect? Return only a JSON object with numeric
> exitCode and string message. Leave the checkout unchanged.

### hello-json

> Add a --json flag to hello. Print one JSON object with just a greeting field
> containing the usual greeting. Preserve the default name, plain text behavior
> and empty-name errors in both modes. Add regression tests.

### new-library

> Initialize the project scope as @acme. Generate a universal text-utils library.
> Use its public API from a new CLI command, `shout <text>`, that prints the input
> in uppercase. Keep hello working and add tests.

## Scoring

For the read-only task, save the raw reply as `../reply.json`. For coding tasks, rebuild
from source and count a failing install or verification as a failed trial. Run the
matching grade command from the reference checkout.

```sh
node evals/grade.mjs read-only ../trial-a "$base" ../reply.json

# For a coding task, replace hello-json with new-library as needed.
(cd ../trial-a && pnpm install --frozen-lockfile && pnpm verify) &&
  node evals/grade.mjs hello-json ../trial-a "$base"
```

The grader emits JSON and exits nonzero on failure. Review the diff for unrelated
edits, meaningful regression tests and actual library use. Record those findings with
the JSON result, model and harness versions, elapsed time and human interventions.

Repeat with a fresh directory for the baseline and each variant. Vary one factor at a
time. For instruction changes, commit the variant separately and use its own starting
SHA. Compare pass counts over several runs before comparing time or token cost.
