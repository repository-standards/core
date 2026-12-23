---
status: Accepted, revised by ADR-075 (one question before publishing; the pull request is not the review)
date: 2026-09-16
---

# ADR-062: a contributed run is the full run, anonymised, or nothing

## Context

[ADR-045](ADR-045-record-run-feeds-the-existing-corpus-consent-gated.md) let an adopter contribute
at two levels: the prompts alone, or the prompts plus the agent's text and the tool log. The first
two external records (`anon-r3k`, `anon-x8v`) both took the cheaper level. Nobody outside those
sessions can replay their verdicts, so they are not evidence. The owner decided on 2026-09-16 that
an adopter contributes something that can be checked, or contributes nothing.

## Options considered

- **A - Keep both levels, recommend the fuller one.** Rejected: the cheaper branch stays, and both
  records took it.
- **B - Add a middle level: agent text without the repository name.** Rejected: a third branch on
  the same menu.
- **C - One shape: the full run, anonymised, or nothing (chosen).**
- **A held-for-review answer, or a named record.** Both rejected: adopters take the last answer on
  a list, and a repository name adds nothing to a finding replayed from the turns.

## Decision

Option **C**.

- `adopt.evidence` has two answers: **send it** (recommended) / **send nothing**.
- A record carries the literal user turns, the agent's text, the names of the tools that ran, the
  scoring and the result line. It carries an opaque code instead of anything that identifies the
  repository. [`skills/record-run/SKILL.md`](../../skills/record-run/SKILL.md) holds the procedure.
- `record.participation` is retired. The pull request author and the agent turns answer what it
  asked. Its write gate on `docs/validation/**/runs/*.json` moves to `adopt.evidence`.

Revised 2026-12-22 by [ADR-075](ADR-075-nothing-is-sent-without-a-yes-to-what-is-sent.md):
`record-run` asks one question before publishing. The pull request is not the review.

## Consequences

- Every new record can be replayed against the text it was scored on.
- Some adopters who would have sent prompts only will send nothing. That is accepted.
- The scrub carries more weight, because the agent's text may quote what a tool read. Raw tool
  input and output never go in.

## Confirmation

`tools/human-prompting.mjs` refuses a run dated after 2026-09-16 that carries no agent turn and no
transcript; older records still pass. `tools/elicitation-guard-test.mjs` asserts a record is refused without the intake
answer.

## Revisit when

- A published record carries something the scrub missed and the adopter did not catch.
- **send nothing** is taken so consistently that the corpus stops growing.

## Related

- [ADR-045](ADR-045-record-run-feeds-the-existing-corpus-consent-gated.md) - its two levels are
  revised here; the corpus, the scrub and the consent gate stand.
- [ADR-061](ADR-061-adopt-evidence-recommends-sending-and-consent-is-asked-once.md) - its three
  answers become two; the recommended default stands.
- [ADR-054](ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md) - declared
  `record.participation`; the mechanism and the provenance states stand.
