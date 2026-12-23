# ADR-063: An accepted record must say how it is kept

| | |
| --- | --- |
| **Status** | Accepted (2026-11-11) |
| **Date** | 2026-11-11 |
| **Author** | Łukasz Bodurka |
| **Tags** | decision-records, verification, guards |

## Context

Both record templates carry a `## Confirmation` section, and nothing read it. A record could bind
with the section missing, empty or holding `TBD`. On 2026-11-11, 9 Accepted records in this log had
no such section, and 6 more carried it as `## Compliance`.

## Options considered

- **A - Leave it to review.** Rejected: that produced the 9.
- **B - Require it on every standing record, as
  [ADR-050](ADR-050-a-decision-record-must-name-what-would-reopen-it.md) does for the reopening
  signal.** Rejected: a `Proposed` record may not know yet how it will be enforced.
- **C - Require it on Accepted records, read for shape, and backfill (chosen).**

## Decision

`decision-records-check.mjs` fails an Accepted record whose `## Confirmation` (or `## Compliance`)
is missing, empty, still the template's prompt, or a placeholder that defers the answer. "Review
only" and "nothing confirms this yet" pass, because the check must not push authors into inventing
a guard. The
[record template](../../standard/docs/decision-records/adr/_template.md) states the rule for
authors.

The 9 records are backfilled from what each already said.

## Consequences

- A binding record states where it is enforced, or that nothing enforces it.
- Several backfilled sections say "review only". That is also a list of decisions nothing guards.
- Adopters with older logs see failures on records that predate the rule.

## Confirmation

`tools/decision-records-check-test.mjs` covers the failing shapes, the honest answers and the
exempt statuses. It also runs the check over this repo's own log.

## Revisit when

Backfilled sections read as boilerplate written to satisfy the check, or adopters routinely
suppress the check instead of answering it.

## Related

[ADR-050](ADR-050-a-decision-record-must-name-what-would-reopen-it.md) - the same rule, for the
reopening signal.
