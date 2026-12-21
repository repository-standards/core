The CI jobs the standard ships. They run the same checks you can run by hand, on every pull
request and every push to `main`, so nobody has to remember to.

> **Example.** A teammate opens a pull request that changes payment code and leaves the
> payment spec alone. Nobody needs to notice. `spec-guard.yml` runs the coupling guard, names
> the capability whose spec did not move, and on the scale profile the pull request stays red
> until the spec changes with the code.

## What it is for

A check that runs only on a laptop runs when someone remembers. These workflows put the
answer to "does this repo still follow the standard?" on every change, where a reviewer
can see it.

Every action is pinned to a full commit SHA, and the runner and Node version are exact. The
pipeline that guards your repository cannot change without a diff you can review.

## What is inside

## What it is not for

Your build and test pipeline. Keep it in its own workflow files beside these, so a failed
test and a failed standard check never look the same in the checks list.

A compliance check that needs a secret does not belong here either: a pull request from a
fork could never pass it.

## Decisions behind it

- One workflow serves both profiles: the coupling guard advises at core and blocks at scale -
  [ADR-011](../decision-records/ADR-011-one-standard-two-profiles.md).
- What the compliance run proves is specified in
  [Verify engine](../../specs/verify-engine/spec.md).
