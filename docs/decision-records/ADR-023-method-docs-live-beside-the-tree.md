# ADR-023: Method docs live beside the tree, not inside it

| | |
| --- | --- |
| **Status** | Accepted; reference semantics revised by ADR-025 - the manual is read at latest (`main`), the pin records the state a repo last aligned to |
| **Date** | 2026-07-29 |
| **Author** | Łukasz Bodurka |
| **Tags** | structure, repo-layout, distribution, reference |

## Context

The shipped tree is meant to be the client repo at day zero, yet it carried documents no adopted
repo should own: the adoption checkmap, the repo assessment, the taxonomy, the decision checklist.
Some were marked `adapt: reference`, meaning do not copy, and also `required: true`, so
`self-verify` forced a copy anyway. Every copy then went stale at the next revision.

## Options considered

- **A - Mark them all as reference and leave them in the tree.** The tree keeps misdescribing the client layout.
- **B - Move the method docs out of the tree.** Chosen.
- **C - Keep copying.** Every client carries docs that go stale, which [ADR-004](ADR-004-standard-decisions-by-reference.md) already rejected for records.

## Decision

The method manual lives in [`docs/method/`](../method/README.md), beside the shipped tree. Clients
adopt it by reference, the way ADR-004 handles decision records. The tree keeps two kinds of
documents: artifacts the client authors, and operating manuals for tools the tree ships.

The manifest lists the manual in a `references` section. `self-verify` notes those entries and never
looks for the files in a client repo.

Revised 2026-07-30 by [ADR-025](ADR-025-the-standard-is-living-latest-is-the-target.md): references
are read at latest (`main`), not at the pinned version.

## Consequences

- The tree is exactly what a client gets, and a method revision reaches every client without a copy
  step.
- The cost: reading the method needs the link or a checkout of the standard. An offline client has
  only its own artifacts.

## Confirmation

`tree-check` verifies that each `references[]` path resolves in this repo, and fails when repo-own
material leaks into `standard/`. That a new method document lands in `docs/method/` is review.

## Revisit when

Clients who work offline, without the link or a checkout, become a use case the project needs to
support.

## Related

- [ADR-004](ADR-004-standard-decisions-by-reference.md) - the mechanism this extends
- [ADR-008](ADR-008-standard-repo-three-zones.md) and [ADR-014](ADR-014-one-authored-tree.md) - the zones and the one tree, whose scope this narrows
