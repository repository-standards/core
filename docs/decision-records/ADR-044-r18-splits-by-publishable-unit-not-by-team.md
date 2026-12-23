# ADR-044: R18 splits by publishable unit, not by team

| | |
| --- | --- |
| **Status** | Accepted (2026-08-09) |
| **Date** | 2026-08-09 |
| **Author** | Łukasz Bodurka |
| **Tags** | releases, changelog, monorepo |

## Context

R18 gives a repo one changelog per release line. `rails/rails` has a different shape: thirteen
gems, each versioned and released on its own, each with its own `CHANGELOG.md`, all changing on
one branch. Read literally, R18 asked it for a single root changelog.

## The proposed fix did not survive checking

The owner's first idea was to reuse the per-team split that sprints already have
(`docs/sprints/<team>/`). It does not fit. Sprints split work in time, by team, and only at the
scale profile. Rails' split is code structure, and it exists at every profile. A solo maintainer
of a two-package repo has it and has no sprints, so the reuse would have left that repo with no
fix.

## Decision

Split by **publishable unit**. A repo that ships more than one independently versioned unit from
one tree carries one changelog per unit, in that unit's directory. This is a second clause in
R18, separate from the release-line clause: one splits across branches, the other across the
tree.

There is no new manifest schema and no new tooling. The release-line clause is not mechanically
checked either.

R18 in [the spec](../../standard/SPEC.md) carries the rule.
[The changelog page](../tree/changelog-md.md) covers the file.

## Consequences

- A repo of many packages gets a rule that matches its shape.
- R18 now has two splitting clauses to keep apart.
- Nothing here shows how the two combine in a repo that has both.

## Confirmation

Review only. `self-verify` checks neither clause.

## Revisit when

A real repo needs both at once: several release lines and several publishable units in one tree.

## Related

- [ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) and
  [ADR-041](ADR-041-the-bounded-period-of-work-is-called-a-sprint.md) - the per-team split that
  does not transfer.
- [ADR-035](ADR-035-maintained-release-lines-are-integration-targets.md) - the release-line
  clause this one sits beside.
