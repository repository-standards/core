# ADR-048: Gate artifacts are read for shape, not presence

| | |
| --- | --- |
| **Status** | Accepted (2026-08-10) |
| **Date** | 2026-08-10 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, adoption, verification, consent |

## Context

[ADR-042](ADR-042-intake-is-a-required-artifact-not-a-performed-step.md) made the intake a
required file. Gates 2 and 5, the health report and the counted backlog, had no such check. On
2026-08-10 a real adoption of about 250 files reached drift 0 having produced neither. The owner
got the numbers only by asking.

## Options considered

- **A. Stronger wording in the skill.** Rejected: the instruction was already specific and was
  not followed.
- **B. Required files only.** Not enough alone: a file can exist and still omit the count.
- **C. A review checklist.** Rejected: 250 files have changed by the time anyone reviews.
- **D. A required file plus a guard that reads both artifacts for shape.** Chosen.

## Decision

Option D. R27 in [`standard/SPEC.md`](../../standard/SPEC.md) states what the two artifacts must
carry. `standard/scripts/adoption-gates.mjs` checks it, and as a guard it cannot be waived by a
manifest exception. It checks shape and arithmetic, never judgment.

The consent question splits. "Plan-only or execute" at Step 0 records an intent. The consent that
allows a wave is asked again after Gate 2, with the drift and the count on the table.

## Consequences

- An adoption cannot reach the end without the two artifacts a person decides on, with a total
  that adds up and an owner on every item.
- Every adopted repository carries one more required file.
- A repository that does not fit the eight passes must record a deviation, not drop rows.

## Confirmation

`tools/adoption-gates-test.mjs`, in CI: a scope block whose total does not match its categories
fails `adoption-gates` even while `self-verify` reads drift 0.

## Revisit when

Agents start producing ratings that have the right shape but are guessed. The guard cannot tell a
considered `partial` from a guessed one.

## Related

- [ADR-020](ADR-020-intake-first-adoption.md) - the intake question this splits in two.
- [ADR-006](ADR-006-personas-are-a-validation-gate.md) - an earlier gate artifact that had to be
  more than present.
- [`docs/method/adoption.md`](../method/adoption.md) - the gates and their outputs.
