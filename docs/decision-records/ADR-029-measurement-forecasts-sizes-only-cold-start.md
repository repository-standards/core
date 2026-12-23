# ADR-029: Measurement forecasts the work; sizes only cover the cold start

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-02 |
| **Author** | bodurkalukasz |

## Context

[ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) left open how a team knows
whether work fits before the date. Story points no longer answer it. With an agent in the loop the
same three-pointer takes twenty minutes or two days, so the number says little about the item. Points
also get summed into a velocity, and the velocity becomes the commitment. Closed cycles already
record what really finished. The gap is a new team, which has no closed cycles yet.

## Options considered

- **A - Story points.** The calibration no longer holds, and being summable is what turns them into a commitment.
- **B - Measured history only.** Honest, but it says nothing for a team's first three cycles.
- **C - T-shirt sizes for the cold start, then measurement.** Chosen.
- **D - Sizes alongside measurement for good.** Two live inputs is how `S` quietly becomes 1 and `L` becomes 5.

## Decision

Measurement is the forecast. `size` (`S`, `M` or `L`) is optional, and its standing use is to trigger
a split: an `L` is split before it is pulled.

Below three closed cycles, `timeline-update` may reason from sizes and must say that the result is an
estimate: the shape of what is left, heavier or lighter than the last cycle, never a date. From three on, the projection uses measured durations and ignores sizes. There is no
blended mode. Sizes are never summed, converted to numbers or charted. An item that does not finish
is split, not re-sized, which keeps item counts comparable.

The working text for the `size` field is in
[`standard/docs/backlog.md`](../../standard/docs/backlog.md).

## Consequences

- The forecast improves as history accumulates, with nobody maintaining it.
- The cost: until three cycles have closed, answers rest on guesses and will sometimes be wrong.
- Burndown charts, velocity trends and time tracking stay in a tracker.
- If teams re-size instead of splitting, throughput numbers degrade without anyone noticing.

## Confirmation

Review only for the exclusions. No script notices a points column or summed sizes. `cycle-guard`
(now `sprint-guard`) checks only the `blocked:<id>` references that arrived with this change: the
blocker exists, is not the row itself, and is not already done.

## Revisit when

A team with four or more closed cycles reports that the measured projection is less useful to them
than sizes were.

## Related

- [ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) - the cycles this forecasts from
- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - where per-item history lives
- [ADR-041](ADR-041-the-bounded-period-of-work-is-called-a-sprint.md) - cycles are now called sprints
- `timeline-update`, `sprint-open`, `sprint-close` - the skills that implement this
