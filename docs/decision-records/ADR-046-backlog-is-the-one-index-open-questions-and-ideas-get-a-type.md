---
status: Accepted
date: 2026-08-09
---

# ADR-046: the backlog is the one index; open questions and ideas get a `type`

## Context

Three files answered "what is live in this repo" separately: `backlog.md`, the table in
`docs/open-questions/README.md` (24 standing doubts) and the table in `docs/ideas/README.md`.
Each had its own columns and status words. The dashboard's Backlog tab read only `backlog.md`, so
open questions and ideas did not show there.

## Options considered

- **Three tables, as before.** Rejected: nothing about the three kinds needs three indexes.
- **Fold decision records in as well.** Rejected with the owner: a record is a fork already
  taken, a backlog row is a live intent or a standing doubt.
- **One table with a `type` column.** Chosen.

## Decision

`backlog.md` is the one index. A `type` column holds `task`, `bug`, `open-question` or `idea`; a
row without one is a `task`. The two folder tables go. The folders and their per-topic files stay
and are linked from the row.

Status is per type, and the vocabularies are defined at the top of
[`backlog.md`](../../backlog.md). An `open-question` is `open` or `decided`, never `done`,
because a decided question stays open to a better answer. There is no third state for "being
re-litigated": every decided entry can be challenged at any time.

This binds this repository only. The shipped R14 and R15 do not change.

## Consequences

- The dashboard generator reads `type` and shows a status legend per type. An adopter's backlog
  without the column reads as before.
- How strong a decided answer is lives in the row's `why` text, not in a field.

## Confirmation

Review only: every row in `backlog.md` has a type, neither README carries a table, and each open
question or idea has a row that links to its file.

## Revisit when

The `why` text proves too weak to show how strong a decided answer is. Then `open-question` needs
a structured field.

## Related

- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - the artifact lifecycle this extends.
- [`docs/open-questions/`](../open-questions/README.md) and [`docs/ideas/`](../ideas/README.md) -
  what each type means.
