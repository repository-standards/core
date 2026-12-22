# ADR-074: Nothing is sent without a yes to what is sent

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-22 |
| **Author** | Drafted by the agent while fixing audit findings, awaiting the owner's ratification |
| **Tags** | adoption, consent, privacy |

## Context

Two steps at the close of an adoption send something out. The ping (ADR-047) told the user and
sent, at every wave close, while `SECURITY.md` said "no telemetry". `record-run` (ADR-061,
ADR-062) opened a public pull request on a yes given at intake, before the text existed, and
told the user they could close it "before anyone upstream reads it". That is not true: a pull
request on a public repository is readable, and notifies watchers, the moment it opens, and it
stays readable after it is closed. The record is the user's own words and the scrub is by
pattern, so a client's name inside a sentence survives it.

## Options considered

- **A. Correct the wording only.** Honest, but still publishes text its author has not agreed to.
- **B. Ask at intake only.** Kept for assembling. It cannot cover text nobody has seen.
- **C. Ask at the send, about the exact content (chosen).**

## Decision

C, for both.

- **The ping is opt-in and asked once per adoption**, at the close where drift reaches 0 or the
  user ends the adoption, with its six values shown. The answer is written to the intake file so
  no later wave asks again. No request is made before a yes. `REPOSTDS_NO_TELEMETRY` turns off
  the question as well. ADR-047's payload, endpoint and storage stand.
- **`record-run` asks one question before publishing**, after showing everything that becomes
  public and saying that closing does not take it down. The intake answer still decides whether a
  record is assembled at all, and there is still no question per item.
- Neither question recommends an answer.

## Consequences

- Fewer pings and fewer records. ADR-047 chose "informed" because voluntary prompts go
  unanswered; that cost is accepted, and the public count now means adoptions whose user agreed.
- Counts from before this change included one ping per wave, so the two periods do not compare.

## Confirmation

`tools/skill-contract-test.mjs` asserts both questions come before the send, and that
`SECURITY.md` names every field the ping posts.

## Revisit when

The service or the record starts carrying anything the user has not been shown.
