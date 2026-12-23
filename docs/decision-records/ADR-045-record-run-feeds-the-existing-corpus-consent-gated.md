# ADR-045: `record-run` feeds the existing corpus, consent-gated

| | |
| --- | --- |
| **Status** | Accepted (2026-08-09), revised by ADR-062 (one shape of record, no level choice) |
| **Date** | 2026-08-09 |
| **Author** | Łukasz Bodurka |
| **Tags** | validation, skills, feedback, consent |

## Context

The human-prompting corpus is written almost entirely by people who already know the product,
so it collects prompts the product can already handle. `reporting.md` tells a stranger what to
send, but nobody reconstructs a session by hand once it is over. The evidence is lost when the
session ends.

## Options considered

- **A - capture and send automatically.** Rejected: a run can contain a client's name, internal
  paths and real code. [ADR-021](ADR-021-adoption-feeds-the-standard.md) already rejected
  sending without a yes.
- **B - leave `reporting.md` as the only path.** Rejected: correct in principle, unused in
  practice.
- **C - assemble the record at the end of the session and ask once** (chosen).

## Decision

A skill, `record-run`, assembles the record from the session that just ended and sends it only
with the user's consent.

1. **It feeds the existing corpus.** The output is a row in `prompts.md` and a scored file in
   `docs/validation/human-prompting/runs/`. A separate transcript archive was rejected because
   it would need its own review process.
2. **Consent had two levels:** the user's turns only, or the agent's text and tool log as well.
   Revised 2026-09-16 by
   [ADR-062](ADR-062-a-contributed-run-is-the-full-run-anonymised-or-nothing.md): the full run,
   anonymised, or nothing.
3. **It runs from a checkout of this repo and never ships.** See the correction below.
4. **No new script.** Scrubbing paths, logins and hostnames is a step in
   [the skill](../../skills/record-run/SKILL.md).

## Consequences

- The corpus gets a channel from real adopters, including from runs that failed.
- The scrub is pattern matching, not a guarantee. A client's name inside a sentence still needs
  a human read.
- Every align session ends with one more offer. Declining costs nothing and sends nothing.

## Confirmation

`skills/align-to-standards` offers `record-run` at the end of a run, and `CONTRIBUTING.md` names
both the automated and the manual path.

## Revisit when

- The scrub lets identifying content through despite the human read.
- Level 1 alone proves to still collect too little to explain a finding, or Level 2 proves too
  heavy an ask. The first happened, and ADR-062 is the answer.

## Related

- [ADR-021](ADR-021-adoption-feeds-the-standard.md) - the consent pattern reused here.
- [ADR-019](ADR-019-lifecycle-procedures-are-agent-portable.md) - why this is an executable
  skill.
- [The human-prompting corpus](../validation/human-prompting/README.md) - the scoring method.

## Correction (2026-09-03)

Point 3 first shipped `record-run` into every adopted repo, for the sake of re-entrant runs. In
the one real re-entrant run the owner objected to exactly that: it is a one-time adoption skill
and does not belong in the client's repo. It moved to `skills/record-run/`.
