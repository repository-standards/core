The engineering principles: the handful of things this repository refuses to trade away.
Everything else - decisions, specs, conventions, code - answers to this file.

> **Example.** A pull request adds a shiny new queue library. The file says "Boring, proven
> tech" and that a new library needs an ADR, so the agent stops and proposes a record
> instead of quietly installing it. The argument happens once, in writing, and not again in
> every review.

## What it is for

Giving a trade-off something to be wrong against. Most engineering arguments are between
two reasonable positions, and without a stated lean they are settled by whoever cares most
that day.

The file ships with the standard's own defaults - boring tech, small pull requests, exact
versions, a seven-day cooldown on new package versions, no writes to remote databases, no
secrets in the repo. They are marked as a template: keep, cut or rewrite each one, then
delete the note. Shipping them unread means adopting commitments nobody on your team
agreed to.

## What it is not for

- **Decisions.** A principle is a standing preference; a record applies it to one case.
- **Rules.** How a commit is formatted is a convention.
- **Anything you would drop under pressure.** A principle broken the first time it costs
  something teaches everyone the file is decoration.

## Decisions behind it

- Exact versions and the cooldown come from
  [ADR-017](../decision-records/ADR-017-consumed-versions-pinned-exact.md).
- Short on purpose: a list nobody can hold in their head cannot be applied when it matters.
