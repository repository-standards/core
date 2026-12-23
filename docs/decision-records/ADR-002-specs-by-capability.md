# ADR-002: Capability specs are organized by capability/domain, not by ticket or page

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-07 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, specs |

## Context

A capability spec needs one organizing axis, and the wrong one keeps coming back. A real
align produced `specs/cms/001-core/`: Spec Kit's ticket numbering leaking into a repo that
wanted domains. Agents file these specs, so the axis has to be unambiguous and checkable.

## Options considered

- **Per ticket** (Spec Kit's `NNN-feature/`). Re-created on every branch. It maps to changes,
  not to the current truth.
- **Per page or route** (`pdp/`, `checkout/`). A concept like *packages* appears on the
  homepage, the product page and checkout, so its spec exists three times and drifts.
- **Per capability / domain.** One domain, one spec.

## Decision

Specs are organized **by capability / domain**. Where a capability shows up is a
cross-reference in the docs, never a spec axis.

The rule is R8 in [`SPEC.md`](../../standard/SPEC.md); how to apply it is in
[`specs/README.md`](../../standard/specs/README.md) under "Structure".

### Consequences

- Each domain has one spec to read and one to update.
- For a new domain, "which capability owns this?" is a judgment call.

## Confirmation

`scripts/spec-structure.mjs` fails on ticket-numbered spec paths. A page name and a
capability name are both just folder names, so page-named specs are caught in review only.

## Revisit when

A domain cannot be expressed as a capability, or capability boundaries stop matching how the
product is reasoned about.

## Related

- [`specs/README.md`](../../standard/specs/README.md)
- [`spec-structure.mjs`](../../standard/scripts/spec-structure.mjs)
