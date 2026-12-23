# ADR-060: The adoption is guarded from the checkout that drives it

| | |
| --- | --- |
| **Status** | Accepted (2026-09-03) |
| **Date** | 2026-09-03 |
| **Author** | Łukasz Bodurka |
| **Tags** | elicitation, guards, adoption, bootstrap |

## Context

Hours after [ADR-059](ADR-059-landing-the-guard-is-a-mechanism-too-not-only-an-instruction.md),
an adoption skipped the question round and wrote `docs/adoption-intake.md` with its own answers.
Nothing refused it. An adoption runs from a checkout of this repository, and hooks bind from the
session's own directory. This repository ships the guard and had never wired it for itself.

It could not simply wire it. It carries the same gated paths an adopter does, and its only ledger
is the shipped template with every row `pending`, so every ordinary write here would be refused.
The guard also read the ledger from the working directory, so answers here could have vouched for
writes into another repository.

## Options considered

- **Say again that the questions are asked, not read.** Rejected: the skill already said it.
- **Wire the guard the way an adopter does.** Rejected: nobody could work here.
- **Let a repository narrow the scope with an environment variable.** Rejected: any adopter could
  set it and exempt itself.
- **Give this repository its own answered ledger.** Rejected: marking questions nobody asked as
  `human` is the fabrication ADR-054 exists to catch.
- **Judge only the writes that leave a driving checkout.** Chosen.

## Decision

- **The guard reads which side it is on from the tree's shape.** A checkout with the shipped tree
  under `standard/` drives adoptions. There the guard judges only writes into other work trees.
- **This repository wires the guard** in its own `.claude/settings.json`.
- **The ledger is read in the tree that owns the write.** A move that touches two work trees has
  no single owner and is refused.

The full behaviour is in [`specs/elicitation/spec.md`](../../specs/elicitation/spec.md).

## Consequences

- An adoption driven from here is covered from its first write.
- An unasked artifact written in this repository is not refused. Its own review and gates have to
  catch that.
- A run that skips the questions and writes no gated file is not caught here. It fails the check
  for the missing intake instead.

## Confirmation

`tools/elicitation-guard-test.mjs`, in CI: this checkout wires the guard, its own writes pass,
the same write is refused in a tree without that shape, and an answer committed here settles
nothing in an adopter's tree.

## Revisit when

- This repository gains an honest ledger of its own.
- A second checkout starts driving adoptions. The wiring test knows only this one.
- A defect lands here that this rule let through. That argues for adopting the standard here in
  full.

## Related

- [ADR-054](ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md) - the three
  layers this extends.
- [ADR-042](ADR-042-intake-is-a-required-artifact-not-a-performed-step.md) - why a skipped
  question round still meets a write.
- [ADR-020](ADR-020-intake-first-adoption.md) - intake comes first.
- R28 in [`standard/SPEC.md`](../../standard/SPEC.md).
