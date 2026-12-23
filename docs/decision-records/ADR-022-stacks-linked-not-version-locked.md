# ADR-022: Stacks are linked, not version-locked - no standards version requirement

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-29 |
| **Author** | Łukasz Bodurka |
| **Tags** | stacks, versioning, coupling, ecosystem |

## Context

[ADR-016](ADR-016-stacks-are-satellite-repos.md) gave each stack a `standards: ">=X <Y"` range. The
only stack declared `>=0.8 <1` while the core stood at 0.7.2, so it was formally incompatible with
everything that existed. No tool ever read the range, and `<1` would have shut out 1.0. What a stack
really depends on is the manifest contract - the schema and adapt classes `self-verify` uses to
merge the layers - and that rarely changes.

## Options considered

- **A - Keep the range and enforce it.** Every core release would start a range chase across stack repos.
- **B - Loosen it to `>=0.7`.** Still implies lockstep and still needs upkeep.
- **C - Drop the range, keep the link.** Chosen.

## Decision

`stack.manifest.json` carries no standards version requirement. Its `registry` back-pointer and
`technology` field say which ecosystem it belongs to. `self-verify` reports the stack layer and
merges its entries, and checks nothing about versions.

If the core ever breaks the manifest contract itself, that is an explicit migration recorded in the
core's changelog. Stacks follow it as a bug fix, not as a range bump.

This revises only ADR-016's range clause. The rest of that record stands.

## Consequences

- Stacks and the core release on independent clocks, with one field and one gate fewer.
- The cost: no check stops a stale stack from falling behind a contract change. The stack's own boot
  CI and the delisting policy in [`stacks.json`](../../stacks.json) have to surface it.

## Confirmation

Review only. A stack that added a version requirement would be caught in review of that stack's pull
request, not by a gate here.

## Revisit when

- The core breaks its manifest contract.
- A stale stack drifts behind a contract change and neither the boot CI nor the delisting policy
  notices.

## Related

- [ADR-016](ADR-016-stacks-are-satellite-repos.md) - stacks are satellite repos; its range clause is revised here
- [ADR-017](ADR-017-consumed-versions-pinned-exact.md) - pinning covers what a build consumes; the stack link is discovery metadata
