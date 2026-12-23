---
status: Accepted, revised by ADR-058 (one marker for both cases)
date: 2026-09-03
---

# ADR-057: an artifact the adoption drafted or stubbed says so at the top of the file

## Context

An adoption question can be answered now, suggested for later review, or left as a stub
(ADR-054). The last two leave work for a person, and the only trace was one ledger row per
question. A run that drafted twelve decision records under one "suggest" left one row. The files
said nothing. A record rebuilt from code read `Status: Accepted`, like a decision somebody had
made.

## Options considered

- **A hand-written list of files that wait on a person.** Rejected: it is wrong the first time
  someone confirms a file and forgets the list.
- **One ledger row per artifact.** Rejected: the file still says nothing, and the ledger answers
  "was this asked", not "is this checked".
- **A marker in the file, with the list derived from the markers.** Chosen.

## Decision

**Every artifact written under `suggest` or `stub` opens with a marker line under its title, and
the tooling reads that marker:**

```
> [NEEDS REVIEW] drafted by the adoption run on 2026-09-03 from the route table and
> `roles.js`. Backlog: PERSONAS-1.
```

- Each marked artifact has its own backlog row, so it can be assigned to one person.
- A drafted decision record is `Proposed`, not `Accepted`. Whoever confirms it changes the status
  and removes the marker in one commit.
- The marker leaves with the review and nothing else. `git log` says who removed it and when.
- The adoption percentage does not move. `self-verify` reports the number of markers beside it.

The working rules are in the [elicitation README](../../standard/.claude/elicitation/README.md).

Revised 2026-09-03 by [ADR-058](ADR-058-one-marker-says-a-human-has-not-looked-yet.md): the
separate `[STUB]` marker is gone, and `[NEEDS REVIEW]` covers both cases.

## Consequences

- A reader sees in the file itself that nobody has confirmed it.
- A run that used to end with twelve Accepted records ends with twelve Proposed ones and twelve
  backlog rows. That is true, and it looks worse.

## Confirmation

`self-verify` counts the markers, and `elicitation-provenance` fails when a marker names a
backlog row that does not exist. Whether a removed marker meant a real review is review only.

## Revisit when

- Markers are removed in commits that change nothing else in the file.
- The ledger rows and the markers disagree and no check catches it.
- A team assigns the rows without opening the files. Then the marker is a duplicate.

## Related

- [ADR-054](ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md) - the three
  answers.
- [ADR-038](ADR-038-adopted-percentage-is-structural-substance-is-judgment.md) - why the
  percentage does not move.
- [ADR-048](ADR-048-gate-artifacts-are-read-for-shape-not-presence.md) - checks read shape.
- R17 and R27 in [`standard/SPEC.md`](../../standard/SPEC.md).
