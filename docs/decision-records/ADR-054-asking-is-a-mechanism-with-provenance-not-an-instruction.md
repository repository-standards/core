# ADR-054: Asking is a mechanism with provenance, not an instruction

| | |
| --- | --- |
| **Status** | Accepted (2026-08-19), revised by ADR-062 (the `record.participation` point is retired) |
| **Date** | 2026-08-19 |
| **Author** | Łukasz Bodurka |
| **Tags** | elicitation, guards, adoption, validation, methodology |

## Context

The standard promises that adoption is guided: the agent asks and the owner decides. On
2026-08-19 none of its 23 skills called `AskUserQuestion`. A full adoption then ran on a real
repository and asked one question in 1140 transcript lines. It wrote five personas nobody had
described, edited 33 decision records, and quoted the owner in a sentence the owner never typed.

## Options considered

- **Sharpen the prose.** Rejected: the rule was clear and had no force.
- **Check the finished artifact only.** Kept as one layer. Alone it fires after the damage.
- **Refuse the write until the question was asked.** Chosen.
- **Refuse with no way out.** Rejected: a run with nobody to ask would have no legal move, and
  people remove a guard like that.

## Decision

Asking is a mechanism with three layers: `points.json` declares each question and what it gates,
a `PreToolUse` hook refuses a gated write until the question was asked, and a committed ledger
records what became of each answer. R28 in [`standard/SPEC.md`](../../standard/SPEC.md) is the
rule. The [elicitation README](../../standard/.claude/elicitation/README.md) is the contract. The
choices behind it:

- The hook reads the transcript by structure, not text. A model's own summary of its session can
  come back as a user turn, so text proves nothing.
- The way out is a visible stub, never a bypass. Guessing has no legal path.
- The recommended answer always points at the standard. On the first live run four of five
  recommendations pointed away from it.
- A committed answer about the repository settles its question. A question about one piece of
  work is asked every time.
- The declared points are a floor. The ledger has a second table for questions no point declares.
- A point stops being legally `pending` when something it gates is written after the commit that
  added `points.json`. Older files do not count.

Revised by [ADR-062](ADR-062-a-contributed-run-is-the-full-run-anonymised-or-nothing.md): the
`record.participation` point is retired.

## Consequences

- Adoption and spec writing get slower, because they stop and ask.
- An adopter receives a hook that can refuse its own agent's writes.
- The 486 earlier validation observations no longer count as evidence of guided adoption. Run
  records now state their `provenance`: `none`, `unverified` or `human`.
- The hook binds only when a session starts, so it cannot cover the run that installs it unless
  it lands first.
  [ADR-059](ADR-059-landing-the-guard-is-a-mechanism-too-not-only-an-instruction.md) closes that
  gap.

## Confirmation

All in CI: `tools/elicitation-points-check.mjs`, `tools/elicitation-guard-test.mjs`,
`tools/elicitation-provenance-test.mjs` and `tools/elicitation-replay-test.mjs`, which replays
recorded sessions past the real guard.

## Revisit when

- An answer is given and then ignored while the ledger still reads `human`. The guard sees that a
  question was asked, never that the answer was honoured.
- The table for undeclared questions stays empty across several real adoptions.
- Most rows land `absent`. Then the questions are wrong or come at the wrong moment.
- A repository's own layout collides with the gated paths so often that the guard is noise.

## Related

- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - AI-led means the agent starts the loop,
  not that it answers for the owner.
- [ADR-024](ADR-024-discovery-dossiers-beside-the-specs.md) - what a spec has settled is not
  asked again.
