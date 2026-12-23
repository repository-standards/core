# ADR-042: Intake is a required artifact, not a performed step

| | |
| --- | --- |
| **Status** | Accepted (2026-08-09) |
| **Date** | 2026-08-09 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, adoption, verification, process |

## Context

[ADR-020](ADR-020-intake-first-adoption.md) made adoption start with Step 0: measure the repo,
then run one question round. Nothing recorded that it happened. The answers scattered into
`PRODUCT.md` and the manifest, so an agent that ran Step 0 and one that skipped it and guessed
produced the same diff.

## Options considered

- **A - a stronger instruction.** Rejected: Step 0 is already the most detailed section in
  `SKILL.md`, and more words do not check anything.
- **B - a `PreToolUse` hook that blocks skipping the round.** Rejected: hooks fire on tool calls
  and cannot tell which section of a skill is running.
- **C - an audit at step 8.** Rejected: by then the wrong profile or routing has already landed.
- **D - a required manifest artifact** (chosen). It is the mechanism `PRODUCT.md` already uses,
  so it needs no new tooling.

## Decision

Step 0 writes `docs/adoption-intake.md`, a required core entry in the manifest, as its last
action before routing. The file records what Step 0 measured and the answers it got. It is never
deferred to a later wave, and a repo that re-enters adoption updates it in place.

The rule is R26 in [the spec](../../standard/SPEC.md). The shape is in
[the template](../../standard/docs/adoption-intake.md).

## Consequences

- A run that skipped intake now fails `self-verify`, the same way a missing `PRODUCT.md` does.
- A later maintainer can read what was measured and asked.
- Every adopted repo carries one more required file, including a repo that only ran an
  assessment.

## Confirmation

`standard.manifest.json` carries the entry under R26. A repo with no intake record and an
otherwise complete tree reports one drift.

## Revisit when

An agent fills `docs/adoption-intake.md` with invented or hollow content that still passes. That
would be the same problem one level down.

## Related

- [ADR-020](ADR-020-intake-first-adoption.md) - the step this gives a record.
- [ADR-006](ADR-006-personas-are-a-validation-gate.md) - the precedent for a gate artifact that
  never waits for a later wave.
- [ADR-037](ADR-037-a-repo-may-register-more-than-one-stack.md) and
  [ADR-039](ADR-039-capabilities-whose-code-is-not-here.md) - earlier fixes for an outcome that
  nothing could check.
