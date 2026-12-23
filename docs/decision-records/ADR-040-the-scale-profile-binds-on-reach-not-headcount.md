# ADR-040: The scale profile binds on reach, not on headcount

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-07 |
| **Author** | bodurkalukasz |
| **Decided by** | the author |
| **Tags** | profiles, adoption, manifest, solo |

## Context

[ADR-011](ADR-011-one-standard-two-profiles.md) set up two profiles: core for every repo, scale
for teams. The profile picker then told adopters to flip to `scale` "when the second regular
contributor arrives". But nothing on the scale list is there because of a second pair of
hands.

The picker also oversold the discount. Core checked 82 entries and scale 91, so the flag was
worth nine entries. The picker also said core runs its guards locally, but CI is required at core.

## Options considered

- **A - keep headcount, move the number.** Rejected: a solo library with ten thousand users
  needs release notes, and a team of four in one room needs none of the scale set.
- **B - a third profile for small teams.** Rejected: it splits a nine-entry difference into two
  smaller ones, and every future entry has to classify itself three ways.
- **C - trigger on reach, and state the measured discount** (chosen).

## Decision

> **Core is whatever keeps knowledge alive; scale is whatever carries it to someone who is
> not in the room.**

Any one reach condition makes a repo `scale`: asynchronous handoff, outside contributors,
outside readers of execution state, a release audience that is not the authors, or users nobody
here is. Headcount is not a condition. R20 in [the spec](../../standard/SPEC.md) carries the
rule. The conditions, the nine entries and what the flag does not change are in
[adoption](../method/adoption.md).

There is no third profile for team size. A repo between the two either declares `scale` and
excepts the documents it does not carry, or declares `core` and carries the extras it needs.
Carrying more than the profile requires is not drift, and it is not verified.

ADR-011's mechanism is unchanged, and no entry changes profile here.

## Consequences

- Core looks heavier than the old picker claimed, because the old claim was false.
- Reach is a judgment where headcount was a fact. Some repos will answer it wrongly.
- The nine entries are named in prose, so renaming one can leave the picker stale.

## Confirmation

`facts-check` compares the scale-entry count in `docs/facts.json` with the manifest and the
prose. `node scripts/self-verify.mjs --profile core` prints how many entries it skipped.

## Revisit when

An adopter with two to five people cannot answer the conditions without already knowing the
artifact list. Or every repo that meets one condition meets all five, which would mean only the
label was wrong. The smallest team on record when this was decided had 38 authors.

## Related

- [ADR-011](ADR-011-one-standard-two-profiles.md) - its trigger is replaced here; its mechanism
  stands.
- [ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) and
  [ADR-032](ADR-032-re-entry-is-core-tracker-sync-is-an-extension.md) - earlier uses of the same
  test.
- R16 (CI at core), R17 and [ADR-004](ADR-004-standard-decisions-by-reference.md) (exceptions).
- [`docs/open-questions/profiles.md`](../open-questions/profiles.md), and `PROF-3` in
  [`backlog.md`](../../backlog.md).
