# ADR-021: Adoption feeds the standard - the loop closes upstream

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-29 |
| **Author** | Łukasz Bodurka |
| **Tags** | feedback, ecosystem, issues, adoption |

## Context

Adoption runs produce the evidence a standard needs, and all of it stayed in the target repo.
Deviations became manifest exceptions there, and drift went to that repo's backlog. When the
registry had no stack for a technology, the fallback wrote a local `docs/stack-decisions.md` and the
request for a stack was lost.

## Options considered

- **A - File issues automatically.** Most signal, but an agent would publish to a third-party repo without a human yes.
- **B - Leave it to humans.** The status quo. The human never sees the friction the agent hit, so it dies in the session.
- **C - The agent offers, the user decides, issue forms give it a shape.** Chosen.

## Decision

The align flow offers to report upstream in two cases: the registry has no stack for the detected
technology, or the run hit friction the standard should have prevented. `update-to-latest` carries a
lighter version of the same step. The agent brings a ready title and body, and the user says yes or
no to each issue. Without a yes nothing leaves the target repo.

The channels are the forms in `.github/ISSUE_TEMPLATE/` (stack request, adoption friction, bug). What
each one is for is in [`CONTRIBUTING.md`](../../CONTRIBUTING.md) under "Feedback from adopters".

## Consequences

- The registry gets a demand signal, and the standard gets field evidence the owner did not have to
  notice personally.
- The cost: one more decision at the end of a run. Issue quality depends on the agent's summary, and
  the forms' required fields only set a floor.

## Confirmation

The three forms exist in `.github/ISSUE_TEMPLATE/`. That the align flow offers them and asks consent
per issue is review only.

## Revisit when

- Agent-filed issues turn out poor despite the required fields. That pushes back toward option B.
- The standard drops its stance against silent side effects. Only that would reopen option A.

## Related

- [ADR-012](ADR-012-in-repo-instructions-are-the-source-of-truth.md) - knowledge lands where it belongs
- [ADR-016](ADR-016-stacks-are-satellite-repos.md) - the registry this feeds
- [ADR-020](ADR-020-intake-first-adoption.md) - the intake that detects the technology
- [Open questions](../open-questions/README.md) - the path for human challengers
