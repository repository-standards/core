# ADR-043: An existing decision process gets an exception, not a second home

| | |
| --- | --- |
| **Status** | Accepted (2026-08-09) |
| **Date** | 2026-08-09 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, adoption, decisions |

## Context

R5 requires contestable choices to be recorded, and `docs/decision-records` is a required entry
in the manifest. Adoption never asked whether the repo already had a decision process. The git
project decides design on its mailing list, and vim through its maintainers. Both would have
been given an empty `docs/decision-records/` beside a process that works, and two records of one
choice can disagree.

## Options considered

- **A - do nothing.** Rejected: the repo gets a second home for its decisions without being
  asked.
- **B - detect it and stop, as with an AI-policy ban.** Rejected: an existing process does not
  prohibit this standard, and the answer is often "adopt ours anyway".
- **C - detect it, ask, and record the answer** (chosen).

## Decision

Step 0 looks for an existing decision process. When it finds one, it asks: adopt this standard's
ADR/BDR mechanism from now on, which is the default, or keep the repo's own.

Keeping their own is recorded as an exception on the `docs/decision-records` manifest entry,
with a reason. `self-verify` then reports it as excepted. This uses the manifest's existing
`exceptions` mechanism and adds no rule.

The signals to look for and the exception's form are in
[the intake procedure](../../skills/align-to-standards/intake.md).

## Consequences

- A repo with a working process no longer gets a second one by omission, and either answer is
  visible.
- Step 0 has one more thing to detect. Most repos have no such process and are never asked.

## Confirmation

The intake procedure names the detection and the question. A repo that keeps its own process
carries a `docs/decision-records` exception with a reason.

## Revisit when

The signals repeatedly miss a real decision process. That calls for another signal or a
different approach, not just a wider list.

## Related

- [ADR-020](ADR-020-intake-first-adoption.md) - measure before asking.
- [ADR-042](ADR-042-intake-is-a-required-artifact-not-a-performed-step.md) - the record of what
  intake did.
