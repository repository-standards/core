# ADR-003: Capability specs are buildable, not descriptive

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-07 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, specs |

## Context

How deep does a spec go? One that only describes *what* the system does cannot be implemented
or verified from. It drifts into vague prose and the code becomes the real source of truth.
But thin, peripheral capabilities should not be forced into heavy detail.

## Options considered

- **Descriptive.** Prose, no contracts. Cheap, but it cannot be built from or checked.
- **Buildable.** Carries the contracts: data, interface, algorithms, state machine, config
  and Given / When / Then acceptance criteria.

## Decision

Specs are **buildable** by default. A lighter `behavioral` tier exists for thin capabilities
and must be declared in the spec, so the gap is visible. It is not available to a capability
that carries money, security, data integrity or an external contract.

The rule is R9 in [`SPEC.md`](../../standard/SPEC.md); what a buildable spec contains is in
[`specs/README.md`](../../standard/specs/README.md) under "Spec depth".

### Consequences

- An engineer or agent can implement and test from the spec, and the acceptance criteria seed
  the tests.
- Buildable specs take more work to write and keep current.

## Confirmation

The [spec template](../../standard/specs/capability-spec.template.md) carries the required
sections and the tier declaration. Depth itself is checked in review and at reconcile, not by
a script.

## Revisit when

The buildable bar proves too heavy for the domain, or tooling can generate and verify the
contracts well enough to change the trade-off.

## Related

- [`specs/README.md`](../../standard/specs/README.md)
- [`capability-spec.template.md`](../../standard/specs/capability-spec.template.md)
