# ADR-073: Conformance is drift 0; the percentage is a summary

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | conformance, self-verify |

## Context

The spec speaks in MUST and SHOULD, which reads as a threshold. `self-verify` reports drift and an
adoption percentage, which reads as a degree. Someone asking "does this repo conform?" could get
either answer.

## Options considered

- **A - A threshold only, no percentage.** Rejected: a repo mid-adoption loses its progress signal
  ("63% adopted, 17 to go").
- **B - A degree only, no MUST.** Rejected: a number without a bar makes nobody act.
- **C - Both, with distinct jobs (chosen).**

## Decision

C. **A repository conforms when `self-verify` reports drift 0** against its manifest and profile,
with every deviation recorded in `exceptions`. This is the bar R16 in
[`SPEC.md`](../../standard/SPEC.md) calls aligned.

The adoption percentage summarises progress from the same scan. It is
[not a grade](../method/self-verify.md#what-the-number-does-not-say), and no percentage short of
drift 0 is "conformant". Profiles and per-entry `required` decide what the bar contains; they do not
lower it.

## Consequences

The verdict line keeps both numbers, and a reader has to know which one is the bar. The line says
the percentage is not a grade.

## Confirmation

`self-verify` prints "compliant with the standard" only at drift 0, and the drift test asserts it.

## Revisit when

Someone outside needs a graded notion of conformance - a certification, a procurement checklist, a
regulator - and says what threshold they would accept. Nothing internal reopens it.
