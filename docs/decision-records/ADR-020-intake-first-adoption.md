# ADR-020: Adoption is intake-first - measure, then one question round

| | |
| --- | --- |
| **Status** | Accepted (2026-07-29) |
| **Date** | 2026-07-29 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, adoption, layer-2, process |

## Context

Three files gave three different moments for the technology question. The align router asked after
routing, greenfield at its step 4, brownfield at step 8, after specs and guards. A brownfield run
could reconcile for a long time before the user heard about a stack, and nobody explicitly agreed to
Layer 2. There was no route for "just tell me where I stand", and the counted plan did not say who
had to act on each item.

## Options considered

- **A - Keep each phase's own timing.** The timings already contradicted each other.
- **B - Ask for the stack first and scaffold it at once.** Breaks for whom -> what -> how
  ([ADR-006](ADR-006-personas-are-a-validation-gate.md)): the stack serves the product.
- **C - Intake first.** One step measures the repo and asks everything in one round. Chosen.

## Decision

Every align run opens with step 0. It measures the repo, then asks one round of questions: intent,
technology, appetite, and plan-only or execute. Consent to Layer 2 is part of the technology answer.

Asking early does not mean applying early. Brownfield reconciles the stack right after the
assessment, greenfield after personas and product, and a pinned repo adding a stack does it
immediately. A mismatch with the stack is a warning and the user decides, never a hard stop.

Both directions walk the same gates in one order, 0 -> 2 -> 1 -> 3 -> 4 -> 5 -> 6. Stopping after the
assessment is a legal outcome. Every plan item names the role that must act. The gates are described
in [`docs/method/adoption.md`](../method/adoption.md), the questions in
[`intake.md`](../../skills/align-to-standards/intake.md).

## Consequences

- The Layer 2 offer is agreed before any work starts, and the counted plan can be split across a team.
- The cost: even a trivial run starts with a question round, and the phase files must stay
  cross-referenced to the gates on every future edit.

## Confirmation

Review of the flow's own files: `SKILL.md` opens with step 0 and routes four ways, `onboard.md`
offers the stack right after the assessment and reconstructs personas before any spec,
`greenfield.md` scaffolds without asking again, `adoption.md` states the gate order and the
assessment-only stop, and the backlog format carries `owner`.

## Revisit when

- A fifth route appears that needs its own timing for the technology question. Step 0 assumes four:
  start new, bring existing, assessment only, add a stack to a pinned repo.
- The phase files drift from the gates until the single round no longer matches what each phase does.

## Related

- R26 in [`standard/SPEC.md`](../../standard/SPEC.md) - intake leaves a record
- [ADR-006](ADR-006-personas-are-a-validation-gate.md) - why personas are confirmed before specs
- [ADR-016](ADR-016-stacks-are-satellite-repos.md) - the registry intake reads
- [ADR-022](ADR-022-stacks-linked-not-version-locked.md) - why the stack check is not about versions
