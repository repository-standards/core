---
status: Accepted
date: 2026-09-03
---

# ADR-058: one marker says a human has not looked yet

## Context

[ADR-057](ADR-057-a-drafted-artifact-says-so-at-the-top.md) used two markers: `[NEEDS REVIEW]`
for drafted content and `[STUB]` for an empty file. On the first real adoption the second one
earned nothing. A reader and a check want one fact: has a person looked at this file yet. Both
markers said no, and the file itself shows whether it is empty. The `[STUB]` line also did not
say what the file was for.

## Options considered

- **Keep both markers.** An empty file can be told from a draft without opening it. Rejected: two
  strings to search for, teach and keep in step.
- **One marker, where an empty file's line says what belongs in it.** Chosen.

## Decision

**`[NEEDS REVIEW]` is the only marker.** What follows it differs:

```
> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03 from the route table and
> `roles.js`. Backlog: PERSONAS-1.

> [NEEDS REVIEW] nothing written here yet; should hold the options weighed and the reason
> the team keeps Postgres. Backlog: ADR-013-1.
```

A draft says what it was drafted from. An empty file says what it should contain. Both name the
backlog row. Neither names who acts on it, because the kind of artifact already says that.
Everything else in ADR-057 stands.

The convention is described for adopters in the [elicitation
README](../../standard/.claude/elicitation/README.md).

## Consequences

- There is one string to search for, teach and check.
- The count no longer separates drafts from empty files. The line still does, for anyone who
  reads it.

## Confirmation

`self-verify` counts the one marker, and `elicitation-provenance` checks the backlog row it
names. Whether an empty file's line says what belongs there is review only.

## Revisit when

- A real team wants drafts and empty files apart on the dashboard without opening them.
- Any of ADR-057's own triggers fires.

## Related

- [ADR-054](ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md) - the three
  answers; two of them share this marker.
- [ADR-038](ADR-038-adopted-percentage-is-structural-substance-is-judgment.md) - the percentage
  still does not move.
