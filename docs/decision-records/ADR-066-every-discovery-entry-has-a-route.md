# ADR-066: Every discovery entry has a route

| | |
| --- | --- |
| **Status** | Accepted (2026-12-11) |
| **Date** | 2026-12-11 |
| **Author** | Łukasz Bodurka |
| **Tags** | discovery, backlog, guards |

## Context

[ADR-024](ADR-024-discovery-dossiers-beside-the-specs.md) gave raw material a home with its
provenance, and its entry template let `Outcome` read `none yet` "which is the normal state"
until something came of it. Nothing ever made something come of it. `discovery-digest` reported
a readiness verdict in chat, and the verdict stayed in the conversation while the entry stayed in
the repository.

Seen in an adopting repository on 2026-12-11: a wiki clean-up produced a correct, complete entry
with two contradictions against an accepted ADR, and it led nowhere. Material that feeds no
decision, idea or story is litter, and agents reading a dossier as context cannot tell it from
material still waiting for a call.

## Options considered

- **A. Status quo** - `none yet` allowed forever; the readiness report is the nudge. It is what
  produced the dossier nobody owned.
- **B. A rule in the skill only** - the digest opens a triage row, nothing checks it. Every rule
  here that existed as prose alone was eventually skipped (ADR-051's archive rule, a year).
- **C. A triage row, checked (chosen)** - an entry not routed in the same pass names an open
  backlog row that triages it; a guard fails an entry whose `Outcome` routes nowhere.
- **D. An expiry date on entries** - stale entries fail after N days. Picks an arbitrary number
  and punishes a topic that is legitimately slow, without saying who must act.

## Decision

Every discovery entry's `Outcome` names either what it became - an idea, a backlog intent, a spec
or a record - or the open backlog row that triages it. That row is `DISC-<topic>` (the capability
prefix where one owns the topic), source `discovery`, one per topic and joined by later entries,
so a bulk ingest does not flood the pool. Its definition of done gives each entry one of three
exits: **keep** and catalogue it, **delete** it (git history keeps the text), or **ask** the owner
and stay `blocked` on the written question.

`discovery` becomes the sixth backlog `source`.

## Consequences

- A repository updating to this version with entries still at `none yet` fails
  `discovery-outcome-check` until it opens one triage row per affected dossier - a single row and
  an id written into each entry. That backfill is the point: those are exactly the entries nobody
  owned.
- A repository that mirrors its backlog to a tracker writes the backlog row id into `Outcome`,
  not the tracker key; the guard resolves ids against `docs/backlog.md`, its archive and sprints.
- Closing the triage row is not enough: each entry's `Outcome` must then name what it became, or
  the closed row trips the guard.

## Confirmation

`standard/scripts/discovery-outcome-check.mjs`, a static guard in the manifest (so `self-verify`
runs it), with fixtures in `tools/discovery-outcome-check-test.mjs` for every refusal and every
legitimate route.

## Revisit when

Adopters routinely satisfy the guard with a permanent triage row nobody closes - a `DISC-*` row
older than a quarter with untouched entries - which would mean the row moved the litter rather
than cleared it, and the check needs an age bound after all.

## Related

- [ADR-024](ADR-024-discovery-dossiers-beside-the-specs.md) - the dossiers this routes.
- [ADR-051](ADR-051-closing-a-backlog-row-is-a-relocation-not-a-deletion.md) - the same shape one
  level up: a closed row names where its content went.
- [ADR-038](ADR-038-adopted-percentage-is-structural-substance-is-judgment.md) - the guard checks
  that a route exists, never whether the triage was any good.
