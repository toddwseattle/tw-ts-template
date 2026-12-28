# Writing Stories

A story says what to build and how you'll both know it works. The proof matters most: an agent
that can run something and see pass or fail can correct itself, and a reviewer can check the
result without trusting a summary.

## When to write one

| Write a story                            | Skip it                     |
| ---------------------------------------- | --------------------------- |
| A new feature                            | A bug fix with a clear test |
| Behavior changing in more than one place | A refactor                  |
| Anything you'd want to discuss first     | Docs or dependency updates  |

## The workflow

1. **Draft it.** Copy `docs/agent/stories/_template.md` to `<slug>.md`, or describe the feature
   and ask your assistant to draft it.
2. **Review the criteria before any code is written.** This is the cheapest time to change your
   mind.
3. **Build it.** `> Implement docs/agent/stories/export-csv.md`
4. **Review it.** `> Have the reviewer agent check this against the story`
5. **Finish.** Tick the criteria, set the status to Done, and link the story in the PR.

## Good criteria

Each one describes a single behavior you can observe, and names its proof:

```markdown
- [ ] Given an invalid password, when the form is submitted, then an error appears below the
      password field and the password is cleared.
      **Proof:** `apps/web-e2e/src/login.spec.ts` — "shows an error for a wrong password"
```

| Weak                    | Why                    | Better                                           |
| ----------------------- | ---------------------- | ------------------------------------------------ |
| "Login works"           | Can't fail clearly     | Name the input and the visible result            |
| "Use a React context"   | Describes the solution | Say what the user gets; put constraints in Notes |
| "Handles errors"        | Which ones?            | One criterion for each failure that matters      |
| "Proof: manual testing" | Nobody can rerun it    | A test, or a command with its expected output    |

Choose the cheapest proof that would really fail: a unit test for logic, e2e for a flow through
the browser, the smoke test for the built CLI. The `testing` skill covers where each one goes.

"Out of scope" is worth the effort. Agents tend to fill gaps, and this is where you tell them not
to.

For a finished example, see
[hello-validates-name.md](../agent/stories/hello-validates-name.md).
