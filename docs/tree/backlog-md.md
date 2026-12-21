The one ordered list of work the repo still owes itself, kept as Markdown next to the code.
An agent can read it, add to it and re-order it without a tracker login.

> **Example.** Mid-change you notice *"the booking export has no retry and dies on a
> timeout - not fixing it now, write it down"*. The agent runs `add-to-backlog` and files one
> row: where it came from, who it is for, and what done looks like. You keep working, and
> the finding is not lost.

## What it is for

Making "I noticed it and did not fix it" a recorded act, so nothing depends on memory.

Every row names a source and a done condition, so an item can actually leave - it goes only
when that condition is met. If you run sprints, the `In flight` table says which items left
the pool, and `scripts/sprint-guard.mjs` fails when an item sits in both places.

## What it is not for

- A mirror of your tracker. The repo holds what is owed; the tracker holds who is doing it
  and how it went. See [tracking work](../method/tracking-work.md).
- Ideas. "Should this exist at all" goes to `docs/ideas/`.
- Wishes without a finish line. "Improve performance" is not an item.

## Decisions behind it

- The backlog holds intents with a definition of done, and execution lives in the tracker -
  [R15](../../standard/SPEC.md).
- The pool and the sprints are one system, and sprints bind only at the `scale` profile -
  [ADR-028](../decision-records/ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md).
