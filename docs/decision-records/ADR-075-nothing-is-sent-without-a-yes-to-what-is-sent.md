# ADR-075: Nothing is sent without a yes to what is sent

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-12-22 |
| **Author** | Drafted while fixing audit findings; accepted by the owner on 2026-12-22 |
| **Tags** | adoption, consent, privacy |

## Context

Two steps at the close of an adoption send something out. The ping (ADR-047) told the user and sent,
at every wave, while `SECURITY.md` said "no telemetry". `record-run` (ADR-061, ADR-062) opened a
public pull request on a yes given at intake, before the text existed, and said the user could close
it before anyone read it. That is false: a public pull request is readable the moment it opens and
stays readable after it is closed. The scrub works by pattern, so a client's name inside a sentence
survives it.

## Options considered

- **A - Correct the wording only.** Rejected: it still publishes text its author has not agreed to.
- **B - Ask at intake only.** Kept for assembling the record. It cannot cover text nobody has seen.
- **C - Ask at the send, about the exact content (chosen).**

## Decision

C, for both. Neither question recommends an answer.

- **The ping is opt-in and asked once per adoption**, with its six values shown. Nothing is sent
  before a yes, and `REPOSTDS_NO_TELEMETRY` turns off the question too. ADR-047's payload, endpoint
  and storage stand.
- **`record-run` asks one question before publishing**, after showing everything that becomes public
  and saying that closing does not take it down. The intake answer still decides whether a record is
  assembled, and there is still no question per item.

The steps are in [`skills/align-to-standards/steps.md`](../../skills/align-to-standards/steps.md)
and [`skills/record-run/SKILL.md`](../../skills/record-run/SKILL.md).

## Consequences

- Fewer pings and fewer records. ADR-047 chose "informed" because voluntary prompts go unanswered;
  that cost is accepted.
- The public count now means adoptions whose user agreed. Earlier counts included one ping per wave,
  so the two periods do not compare.

## Confirmation

`tools/skill-contract-test.mjs` asserts that both questions come before the send, and that
`SECURITY.md` names every field the ping posts.

## Revisit when

The service or the record starts carrying anything the user has not been shown.
