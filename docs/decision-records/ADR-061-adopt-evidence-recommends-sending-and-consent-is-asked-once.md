---
status: Accepted, revised by ADR-062 (two answers, the held-for-review one dropped; record.participation retired) and ADR-075 (the intake yes covers assembling, not publishing)
date: 2026-09-04
---

# ADR-061: `adopt.evidence` recommends sending, and its consent is asked once, not per item

## Context

`adopt.evidence` ([ADR-055](ADR-055-the-adoption-close-runs-before-the-pull-request.md)) offered
two answers and recommended neither. At the close, `record-run`
([ADR-045](ADR-045-record-run-feeds-the-existing-corpus-consent-gated.md)) then asked a separate
yes/no per item, so a session with twenty user turns produced twenty prompts for one decision the
person had already made at intake. The owner hit this on his own repositories and asked for one
question with a default.

## Decision

**`adopt.evidence` recommends `send it`, and the answer governs the whole run.** `record-run` asks
nothing per item. `allowed_provenance` stays `human` alone: recommending an answer does not infer
one, and the person still has to pick.

As accepted, the point had three answers: send it, send it once I have read it, send nothing.

- Revised 2026-09-16 by [ADR-062](ADR-062-a-contributed-run-is-the-full-run-anonymised-or-nothing.md):
  two answers, **send it** / **send nothing**. `record.participation` is retired.
- Revised 2026-12-22 by [ADR-075](ADR-075-nothing-is-sent-without-a-yes-to-what-is-sent.md): the
  intake yes covers assembling the record. Publishing it takes one more yes, to the exact text.

## Consequences

- One decision instead of a number that grows with the session.
- "Consent is per item, never inferred from a prior yes" no longer holds in `record-run`. The
  scrub is pattern matching, not a guarantee, and nobody is made to approve each row it produced.
- `null` stays legal in `recommended` only where no leading answer exists, such as an identity
  claim. The rule is in [`specs/elicitation/spec.md`](../../specs/elicitation/spec.md).

## Confirmation

`tools/elicitation-points-check.mjs` fails when a point's first option differs from its
`recommended` answer in `standard/.claude/elicitation/points.json`. That `record-run` asks nothing
per item is review only.

## Revisit when

- A **send it** answer ships something a human read would have caught.
- Real runs show most people still choose to read first.

## Related

- [ADR-055](ADR-055-the-adoption-close-runs-before-the-pull-request.md) - asking at intake; stands.
- [ADR-045](ADR-045-record-run-feeds-the-existing-corpus-consent-gated.md) - the per-item consent
  this replaces for `record-run`.
- [ADR-021](ADR-021-adoption-feeds-the-standard.md) - the per-issue pattern `record-run` borrowed;
  it stands for friction and stack-request issues.
