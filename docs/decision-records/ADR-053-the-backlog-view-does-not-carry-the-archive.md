# ADR-053: The backlog view does not carry the archive

| | |
| --- | --- |
| **Status** | Accepted (2026-08-19) |
| **Date** | 2026-08-19 |
| **Author** | Łukasz Bodurka |
| **Tags** | backlog, dashboard, methodology |

## Context

[ADR-051](ADR-051-closing-a-backlog-row-is-a-relocation-not-a-deletion.md) required closed rows
to stay reachable in the dashboard and named the "show finished" chip as the way. The chip was
removed in 0.9.13 because it made the count under the list mean two things. That left a
requirement with no surface, and it blocked the first archive cut. No dashboard code read the
archive, and Timeline, the first candidate, reads sprint records, not backlog rows.

## Options considered

- **A. A control on the Backlog tab.** Rejected: it brings back the count that means two things.
- **B. A second input for Timeline.** Rejected: one tab would answer two unrelated questions.
- **C. No surface.** Chosen.

## Decision

**The archive is read as a file, not through the backlog view.** No tab, no control, no generator
input, at either profile. ADR-051's reachability clause no longer applies. It was written against
hiding closed rows inside a live list, and a file with its own name hides nothing.

History by period - what a sprint finished, how much moved - is built from the changelog and the
sprint records.

## Consequences

- The first archive cut is unblocked, and each dashboard tab keeps one input.
- Someone who sees only the dashboard cannot see a closed row.
- If this is wrong, it is cheap to undo: a surface can be added later and no data is lost.

## Confirmation

Review only. No test asserts that `generate-dashboard` does not read the archive.

## Revisit when

- Someone asks what happened to a row, and neither `backlog-archive.md` nor `git log -p
  backlog.md` answers.
- An archive grows until opening the file means searching it.

## Related

- [ADR-046](ADR-046-backlog-is-the-one-index-open-questions-and-ideas-get-a-type.md) - why a
  `decided` open question stays in the backlog.
- [`specs/dashboard/spec.md`](../../specs/dashboard/spec.md) - where the page is told not to read
  the archive.
