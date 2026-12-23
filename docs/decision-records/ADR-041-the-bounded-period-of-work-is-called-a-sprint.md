# ADR-041: The bounded period of work is called a sprint

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-07 |
| **Author** | Łukasz Bodurka |
| **Decided by** | the author |
| **Tags** | backlog, sprints, planning, vocabulary, scale |

## Context

[ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) put a bounded period
of work in the repo and called it a **cycle**. The name was picked over `sprint` to avoid
importing Scrum's ceremony, and because Linear uses it.

In use it failed. The owner reports that people read `cycle` and stop, then ask whether it is a
sprint. Every reader pays for that question. `sprint` costs one clause, once, to readers who
know Scrum.

## Options considered

- **Keep `cycle`.** Rejected: already shipped and free of baggage, but readers stop at it.
- **`sprint`, defined here** (chosen). Readers know the shape at once. It brings expectations
  that have to be denied.
- **`sprint` on the surface, `cycle` in the tree.** Rejected: two names for one thing.
- **`iteration`.** Rejected: as unfamiliar as `cycle`, without Linear's precedent.

## Decision

The bounded period of work is a **sprint** everywhere: `docs/sprints/<team>/<slug>.md`,
`sprint-open`, `sprint-close`, `scripts/sprint-guard.mjs`, the `work-sprints` spec and the
dashboard. ADR-028 stands on everything but the name. What a sprint holds is in
[the work-sprints spec](../../specs/work-sprints/spec.md).

The borrowed word does not import the rest of Scrum:

- **No estimates.** Sizes are never summed
  ([ADR-029](ADR-029-measurement-forecasts-sizes-only-cold-start.md)). There are no story points
  and no planning poker.
- **No velocity as a commitment.** Throughput from closed sprints is used to project, never to
  promise.
- **The date is agreed, not a timebox.** It can move, but the record that it moved stays. An
  unfinished intent is returned to the pool or split, never quietly re-dated.
- **No ceremony is prescribed.** Planning, review and retrospective are a team's business.

Sprints stay scale-only.

## Consequences

- The shipped tree is renamed: `docs/cycles/`, `cycle-guard.mjs`, both skills, the spec and the
  manifest entries. No release carried the old paths.
- Someone will arrive expecting Scrum and find no points and no velocity. That is one sentence,
  once per reader.

## Confirmation

`scripts/sprint-guard.mjs` enforces that an intent is in the pool or in exactly one sprint, and
`tools/sprint-guard-test.mjs` runs in CI. The vocabulary is review only.

## Revisit when

Readers assume the word brings points and a velocity commitment, and treat their absence as the
standard being incomplete.

## Related

- [ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) - why the artifact
  exists and what it holds.
- [`work-periods`](../open-questions/work-periods.md) - the naming question and how use
  overturned the first answer.
