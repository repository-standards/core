---
status: Accepted, revised by ADR-061 (adopt.evidence gets a recommended default) and ADR-062 (record.participation retired)
date: 2026-08-19
---

# ADR-055: the close of an adoption runs before the pull request, and the consent it needs is asked at the intake

## Context

An adoption ends with three steps that tell this project what happened: the friction review
(ADR-021), the offer to keep the session as evidence (ADR-045) and the ping (ADR-047). All three
came after "open one focused PR". On 2026-08-19 the largest field adoption so far, 25 commits and
253 files, ran none of them. No adopter had ever been asked for a transcript. The pull request is
the visible finish line, and what follows it reads as optional.

## Options considered

- **Block `git push` until the consent question was asked.** Rejected: that consent is asked per
  piece of work, so every push in every adopting repository would demand it forever.
- **Leave the order and instruct harder.** Rejected: that is what failed.
- **Move the close before the pull request and ask for consent at the intake.** Chosen.

## Decision

**The close comes before the pull request**, which is the last action of the wave. The order is
in [`steps.md`](../../skills/align-to-standards/steps.md), steps 7 to 10.

**Consent to keep the session is asked in the intake round**, as the point `adopt.evidence`. It
gates `docs/adoption-intake.md`, which an adoption writes early and cannot skip. Only a person
can answer it; it is never inferred or stubbed. It does not cover the ping.

The ping step reads the counter before and after it sends, and reports both numbers.

Revised by [ADR-061](ADR-061-adopt-evidence-recommends-sending-and-consent-is-asked-once.md):
`adopt.evidence` recommends an answer. Revised by
[ADR-062](ADR-062-a-contributed-run-is-the-full-run-anonymised-or-nothing.md):
`record.participation` is retired.

## Consequences

- The intake round has one more question.
- An adoption that keeps nothing says so in the ledger and skips the step out loud.
- The public counter now checks this record: if it stops while adoptions complete, the step has
  drifted again.

## Confirmation

`tools/elicitation-points-check.mjs` verifies that `adopt.evidence` is declared and asked in
`intake.md`. The order of the steps is review only.

## Revisit when

- An adoption completes and the counter does not move, or a run reaches the pull request without
  mentioning the evidence step. The next lever is a guard on the action, once it can be lived
  with.
- An adopter who said yes at the intake objects to what was assembled.

## Related

- [ADR-054](ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md) - the same
  defect one level up.
- [ADR-045](ADR-045-record-run-feeds-the-existing-corpus-consent-gated.md) - what `record-run`
  assembles.
- [ADR-047](ADR-047-adoption-ping-is-informed-not-asked-and-minimal.md) - the ping and its
  payload.
