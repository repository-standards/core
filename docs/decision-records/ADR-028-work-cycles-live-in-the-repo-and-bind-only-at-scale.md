# ADR-028: Work cycles live in the repo, and bind only at scale

| | |
| --- | --- |
| **Status** | Accepted (2026-08-02) |
| **Date** | 2026-08-02 |
| **Author** | Łukasz Bodurka |
| **Tags** | backlog, cycles, planning, tracker, scale |

## Context

The backlog holds intents ordered by risk x leverage. For several people working in parallel it
cannot say who picked up what for this period, what the period is for, or when something will land.
[ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) put execution state and work history in the
tracker. That holds for each item's state. It does not hold for the grouping: git can count the
commits between two dates, but it cannot say which seven intents the team believed it would finish.

## Options considered

- **A - Leave it to the tracker.** "When will this land" then sits behind a tool the standard does not mandate, unreachable from a checkout.
- **B - Cycles in the repo with each item's state.** A worse tracker, kept in step by hand.
- **C - Cycles in the repo as intent plus one aggregate outcome.** Chosen.

## Decision

A cycle is a bounded period of work with an owner, a goal and an agreed end date, one file per cycle
under its team. The date is a planning input the owner may move, not a commitment.

An intent is in the backlog pool or in exactly one cycle, never both. Closing a cycle returns what
did not finish and writes one outcome block: planned, finished, returned, commits in the window, days
elapsed. That block narrows clause 4 of ADR-010. Per-item state and work history stay in the tracker.

`/timeline-update` derives throughput from closed cycles and gives no date when there are too few.
All of this binds at `scale` only; `core` keeps the backlog and nothing else.

Revised 2026-08-07 by [ADR-041](ADR-041-the-bounded-period-of-work-is-called-a-sprint.md): the word is
now sprint, and the files live at `docs/sprints/<team>/<slug>.md`. The guide is
[`sprints-and-timeline.md`](../method/sprints-and-timeline.md).

## Consequences

- The repo answers "when will this land" without a tracker, and the answer improves as cycles close.
- The cost: one more artifact to keep true. The usual failure is a cycle nobody closes, so
  `/timeline-update` reports one past its date instead of projecting from it.

## Confirmation

A guard fails when one intent id appears in more than one place across the pool and the cycle files.
`/timeline-update` refuses to project from too few closed cycles and names the overdue ones.
`self-verify` counts the directory only at `scale`.

## Revisit when

A second team's rhythm needs per-team configuration that one directory per team cannot hold. Or the
first real projection, compared with what happened, is wrong enough to be worse than none.

## Related

- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - the tracker posture this narrows
- [ADR-011](ADR-011-one-standard-two-profiles.md) - why this binds at `scale` only
- [ADR-006](ADR-006-personas-are-a-validation-gate.md) - why items still name the persona they serve
- [Open question: work-periods](../open-questions/work-periods.md) - the name
