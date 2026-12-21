# ADR-073: Conformance is drift 0; the percentage is a summary

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | conformance, self-verify |

## Context

The spec speaks in MUST and SHOULD, which reads as a threshold. `self-verify` reports drift and
an adoption percentage, which reads as a degree. The open question `conformance-is-a-degree`
asked which one is true.

## Options considered

- **A. A threshold only.** Drop the percentage. Loses the progress signal a repo mid-adoption
  needs ("63% adopted, 17 to go").
- **B. A degree only.** Drop the MUST language. A number without a bar acts on nobody.
- **C. Both, with distinct jobs (chosen).**

## Decision

C. **A repository conforms when `self-verify` reports drift 0** against its manifest and profile,
with every recorded deviation in `exceptions`. That is the threshold, and it is the one the MUST
language describes: each required entry is binary, and an unmet one is a change somebody
makes. The adoption percentage is a summary of the same scan for progress, never a grade, and
no percentage short of drift 0 is "conformant". Profiles and per-entry `required` decide what
the bar contains; they do not lower it.

## Consequences

- The verdict line keeps both numbers and already says the percentage is not a grade.
- The open question is resolved and its file is deleted; the deliberation stays in git history.

## Confirmation

`self-verify` prints "compliant with the standard" only at drift 0, and the drift test
asserts it.

## Revisit when

Someone needs a graded notion of conformance the drift number cannot carry - a certification, a procurement checklist, a regulator - and says what threshold they would accept. Nothing internal reopens it.
