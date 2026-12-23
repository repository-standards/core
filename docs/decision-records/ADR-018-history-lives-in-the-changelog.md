# ADR-018: History lives in the changelog, never inside living documents

| | |
| --- | --- |
| **Status** | Accepted; the `changes/` fragments mechanism it mentioned was removed on 2026-08-02 - one path at every profile, `## Unreleased` in `CHANGELOG.md`. The decision (one accumulating history; living documents carry no change-log section) stands unchanged |
| **Date** | 2026-07-29 |
| **Author** | Łukasz Bodurka |
| **Tags** | documentation, changelog, specs |

## Context

Capability specs started growing their own `## Change log` sections, one dated entry per change.
Part of the cause was the coupling guard: it demanded a spec edit for dependency bumps matched by
broad globs, and a history note was the cheapest edit. The specs began to duplicate git and the
changelog, and the behavior got buried under bookkeeping.

## Options considered

- **A change log in each document.** Three competing histories that drift apart.
- **Git only.** Engineers and stakeholders both need a curated view that git does not give.
- **One history home, the changelog process.** Chosen.

## Decision

The changelog process is the only accumulating history. A living document (a spec, ARCHITECTURE,
a runbook) describes the present and carries no change-log or history section. R4 in
[`standard/SPEC.md`](../../standard/SPEC.md) states the rule.

When the coupling guard fires on a change with no behavior in it, the fix is the spec's content or
a narrower map, never a history note. The map hygiene that follows is in
[`standard/specs/enforcement.md`](../../standard/specs/enforcement.md).

Revised 2026-08-02: the `changes/` fragments path was removed. `## Unreleased` in `CHANGELOG.md` is
the one mechanism at every profile.

## Consequences

- Specs stay readable, and routine dependency updates stop forcing ceremonial spec edits.
- The cost: a reader who wants to know what changed lately has to open git or the changelog.
- Repos that already have in-spec change logs move the entries to the changelog and strip the sections.

## Confirmation

Review only: `pre-pr-review` and align flag a change-log section in a spec. A structure lint for it
was intended and does not exist yet.

## Revisit when

A regulated context needs an audit trail inside the document that git and the changelog provably
cannot serve. Or the changelog process is retired.

## Related

- R4, R11 and R18 in [`standard/SPEC.md`](../../standard/SPEC.md)
- [`docs/method/changelog-process.md`](../method/changelog-process.md)
- [ADR-001](ADR-001-decision-record-policy.md) - records policy
