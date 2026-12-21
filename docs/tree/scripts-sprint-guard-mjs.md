Proves that every piece of work is in one place: in the backlog pool **or** in exactly one
sprint, never both and never two.

> **Example.** Someone copies a row from `docs/backlog.md` into the sprint file and forgets
> to remove the original. Now two files both claim the work. `node scripts/sprint-guard.mjs`
> names the id and every file it appears in. Renumbering the copy does not help - the same
> title under two ids is caught too.

## What it is for

Keeping "what are we doing right now?" answerable from the files. A backlog that also lists
what is already in flight is a backlog nobody believes. Besides duplicates, the guard
catches:

- a `blocked:<id>` that points at finished work, or at nothing;
- a `split:<id>` whose remainder row was never created;
- a closed sprint whose unfinished work never returned to the pool;
- an `## In flight` row in the backlog that disagrees with the sprints it names.

By default it reports and exits 0. `--block` makes a violation exit 1.

## What it is not for

Repositories that do not run sprints. With no sprint files the guard says so and exits 0.
It also does not plan anything: opening and closing a sprint is the job of `/sprint-open`
and `/sprint-close`.

## Decisions behind it

- Sprints live in the repository and bind only on the scale profile -
  [ADR-028](../decision-records/ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md).
- Specified in [Work sprints](../../specs/work-sprints/spec.md).
