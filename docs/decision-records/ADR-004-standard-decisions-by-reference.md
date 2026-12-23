# ADR-004: The standard's decisions reach client repos by reference, not by copy

| | |
| --- | --- |
| **Status** | Accepted; mechanism extended to method docs by ADR-023; reading semantics set latest-first by ADR-025 (references resolve at `main` - the living standard) |
| **Date** | 2026-07-07 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, distribution, decision-records |

## Context

A repo that adopts the standard follows the rules its ADRs produced. Should the ADRs
themselves be copied into that repo, or linked? Deviating from the standard is rare;
re-aligning to a newer version is frequent. The client adopts these decisions, it does not
own them.

## Options considered

- **Copy.** Deviating is an edit in place, but every revision of the standard then conflicts
  with the edited copy, and the client's log fills with decisions that are not about its
  product.
- **Reference.** The ADRs stay here. The client gets the rules and a link to the rationale.
- **Copy plus an overlay layer.** More noise, and the update conflict remains.

## Decision

The standard's ADRs are **referenced, not copied**. Clients receive the rules and link here
for the reasons. To deviate, a client writes its **own ADR** that supersedes the standard's
default.

Revised later: [ADR-023](ADR-023-method-docs-live-beside-the-tree.md) extends this to the
method docs, and [ADR-025](ADR-025-the-standard-is-living-latest-is-the-target.md) makes every
reference resolve at `main`.

### Consequences

- An update has no forked ADRs to reconcile, and a client's log stays about its own product.
- A deviation costs a record instead of an edit. It is rare, and the record makes it visible.

## Confirmation

The shipped tree carries the rules and the record templates, not this repo's filled ADRs.
`tools/tree-check.mjs` fails if one leaks in. That a client recorded its deviation as an ADR
is review only.

## Revisit when

Versioned migrations with a 3-way merge (Copier-style) make updateable copies cheap. A
client's own edits would still conflict.

## Related

- [ADR-001](ADR-001-decision-record-policy.md) - the record policy.
- [ADR-002](ADR-002-specs-by-capability.md) and
  [ADR-003](ADR-003-specs-buildable-not-descriptive.md) - the first decisions to reach clients
  this way.
