# ADR-066: Every discovery entry has a route

| | |
| --- | --- |
| **Status** | Accepted (2026-12-11) |
| **Date** | 2026-12-11 |
| **Author** | Łukasz Bodurka |
| **Tags** | discovery, backlog, guards |

## Context

[ADR-024](ADR-024-discovery-dossiers-beside-the-specs.md) gave raw material a home and let an
entry's `Outcome` stay `none yet`. Nothing ever moved it on. On 2026-12-11 an adopting repository
had a complete entry with two contradictions against an accepted ADR, and it led nowhere. An agent
reading that dossier cannot tell litter from material waiting for a call.

## Options considered

- **A - Allow `none yet` forever.** Rejected: it produced the dossier nobody owned.
- **B - A rule in the skill, unchecked.** Rejected: every prose-only rule here was eventually
  skipped.
- **C - A triage row in the backlog, checked by a guard (chosen).**
- **D - An expiry date on entries.** Rejected: the number is arbitrary, it punishes slow topics, and
  it does not say who must act.

## Decision

Every entry's `Outcome` names what it became, or the open backlog row that triages it. There is one
`DISC-<topic>` row per topic, so a bulk ingest does not flood the pool. `discovery` becomes the
sixth backlog `source`. The rule and the three ways a row ends are in
[Discovery](../method/discovery.md).

A repository that mirrors its backlog to a tracker writes the backlog row id into `Outcome`, not the
tracker key, because the guard resolves ids against the backlog, its archive and the sprints.

## Consequences

- A repository that updates with entries at `none yet` fails until it opens one triage row per
  affected dossier. That backfill is the point.
- Closing the triage row is not enough. Each entry must then name what it became.

## Confirmation

`standard/scripts/discovery-outcome-check.mjs`, which `self-verify` runs. Fixtures for every refusal
and every legitimate route are in `tools/discovery-outcome-check-test.mjs`.

## Revisit when

Adopters satisfy the guard with a permanent triage row: a `DISC-*` row older than a quarter with
untouched entries. The check then needs an age bound after all.

## Related

- [ADR-024](ADR-024-discovery-dossiers-beside-the-specs.md) - the dossiers this routes.
- [ADR-051](ADR-051-closing-a-backlog-row-is-a-relocation-not-a-deletion.md) - the same shape one
  level up: a closed row names where its content went.
- [ADR-038](ADR-038-adopted-percentage-is-structural-substance-is-judgment.md) - the guard checks
  that a route exists, never whether the triage was good.
