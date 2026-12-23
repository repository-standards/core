# ADR-007: Modernization is plan-then-refactor, grounded in the recorded knowledge

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-08 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, modernization, adoption |

## Context

Many repos reach for the standard because they have fallen behind: old runtimes, stale
dependencies, dated patterns. The obvious move is to start bumping versions, and it loses
behavior nobody remembered was load-bearing. Adoption already writes that knowledge down.
Does modernization come before it or after?

## Options considered

- **A - Bump first, fix what breaks.** Fast to start. Every fix is a guess about intent, and
  the repo ends up current with quietly different behavior.
- **B - Plan, then refactor, from the recorded knowledge.** Slower to start: no code changes
  until the understanding and the decisions are written.
- **C - Big-bang rewrite.** The most expensive and riskiest option, and it discards the
  behavior the specs were about to capture.

## Decision

**Option B.** Modernization runs at the **end** of adoption: understand, record the decision,
then refactor.

- Each non-trivial move (a breaking major bump, a framework swap, a pattern change) gets an
  ADR or BDR that names the affected capability specs, before any code moves.
- The output is a sequenced, counted backlog of small, reversible steps, plus a maintenance
  strategy so the repo stays current.
- C remains an escape hatch for trivial or unsalvageable repos, recorded as its own ADR when
  taken.

The working steps are in the
[adoption guide](../method/adoption.md#after-alignment-bring-the-tech-current).

2026-07-22: the separate `modernize` skill was folded into that guide
([ADR-014](ADR-014-one-authored-tree.md)). The decision did not change.

## Consequences

- Every change of direction has a reason on record and can be reversed.
- You document and decide before you refactor. Adoption has already produced most of that
  knowledge.

## Confirmation

Review only. A modernization PR that changes a dependency major or a pattern without a
preceding ADR, or without the touched specs green, is incomplete.

## Revisit when

- The rewrite escape hatch is used more than rarely.
- Recording before changing code stops finding real disagreements, because the specs and tests
  already catch what would have been lost.

## Related

- [ADR-003](ADR-003-specs-buildable-not-descriptive.md) - buildable specs are the safety net a
  migration leans on.
- `update-to-latest` is a different thing: it moves the standard's version, not your
  technology.
