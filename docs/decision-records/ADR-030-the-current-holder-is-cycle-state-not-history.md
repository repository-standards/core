# ADR-030: The current holder of an in-flight intent is cycle state, not history

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-02 |
| **Author** | bodurkalukasz |

## Context

[ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) keeps work history in the tracker, and
`cycle-open` therefore refused to name people. Two things broke that. Adoption lets a team track its
work in the repo, and such a team has no tracker to look in. And `owner` is a role, so a cycle whose
rows all say `dev` does not tell anyone who has which item.

## Options considered

- **A - Assignment only in a tracker.** Fails outright for teams that track work in the repo.
- **B - Full execution state in the repo: transitions, timestamps, time spent.** Rebuilds a tracker badly.
- **C - The current holder only, on cycle rows.** Chosen.

## Decision

`assignee` names the person holding an in-flight intent now, on cycle rows only. The pool has no
assignee, because nobody has picked the item up yet.

A row carries one holder. Reassignment overwrites it, and the previous holder is not recorded. When
the cycle closes the file is archived as written. No skill reads or aggregates assignees across
cycles, so the repo never yields a per-person velocity.

This narrows ADR-010 and does not supersede it. The repo gains one field of present state. History
stays in the tracker.

## Consequences

- An open cycle answers "who has this" without a meeting or a second tool.
- The cost: the repo cannot say who used to hold an item. A team that needs that needs a tracker.
- A stale assignee looks authoritative and is wrong, and nothing detects it.

## Confirmation

Review only. `cycle-guard` (now `sprint-guard`) cannot tell whether an assignee is real, still on the
team or current; that would need a roster the standard does not have. `cycle-close` (now
`sprint-close`) reports rows whose status did not change during the cycle, which is the usual symptom
of a stale assignee.

## Revisit when

A team reports that it needed the previous holders after all. A general wish for more tracking does
not reopen this.

## Related

- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - narrowed here
- [ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) - the cycles this applies to, which narrowed ADR-010 first
- [ADR-029](ADR-029-measurement-forecasts-sizes-only-cold-start.md) - what the repo will and will not measure
- [ADR-041](ADR-041-the-bounded-period-of-work-is-called-a-sprint.md) - cycles are now called sprints
