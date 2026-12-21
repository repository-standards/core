How someone outside your team gets a change in. It is short on purpose: it says where to
look and points at the rules instead of copying them.

> **Example.** A new contributor wants to fix a typo in your API docs and opens this file
> first. It sends them to `AGENTS.md` for branch and commit conventions, tells them to run
> the local checks and the `pre-pr-review` skill, and to fill in the pull request template.
> They get it right the first time, without asking anyone.

## What it is for

So a first contribution does not require guessing. Which branch to start from, what to run
before pushing, what stops a change cold - every project has answers, and most keep them in
the maintainer's head.

Because the file only points, there is one copy of each rule to keep true. When a convention
changes in `AGENTS.md`, this page is still right.

## What it is not for

- The conventions themselves. Commit format, branch model, red flags - all in `AGENTS.md`.
- Onboarding to the product. That is the README and `docs/`.

It is expected at the `scale` profile and optional below it: a solo repo has nobody to
address yet.

## Decisions behind it

- Project knowledge has one home, and other files reference it instead of restating it -
  [R3](../../standard/SPEC.md).
