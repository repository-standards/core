# ADR-026: Rebase-merge onto a linear `main`

| | |
| --- | --- |
| **Status** | Accepted; the base-on-the-mainline clause narrowed by [ADR-035](ADR-035-maintained-release-lines-are-integration-targets.md) - a declared, never-rewritten release line is a legal base too |
| **Date** | 2026-07-31 |
| **Author** | Łukasz Bodurka |
| **Tags** | git, workflow, contribution, history |

## Context

The standard did not say how work reaches `main`. This repo lost three PRs' worth of work to that
gap ([case study](../case-studies/stacked-prs-on-a-moving-base.md)), and the rule written afterwards
sat only in its own `CONTRIBUTING.md`, so no adopter received it. The integration method had to be
chosen on purpose, because rebase against merge gets argued again on every PR. A merge commit at
integration is a legitimate shape. The harm comes from
[repeated back-merges](https://docs.kernel.org/maintainer/rebasing-and-merging.html).

## Options considered

- **Merge commit (`--no-ff`).** Lands exactly what CI tested, but reads well only with discipline most repos lack, and it normalizes back-merging.
- **Squash-merge.** No commit hygiene needed, but it coarsens `git bisect` to whole PRs. Kept as the sanctioned alternative.
- **Semi-linear (rebase, then `--no-ff`).** The best of both, but GitHub does not implement it.
- **Rebase-merge with a commit-hygiene bar.** Chosen.

## Decision

Rebase-merge onto a linear `main` is the default, and squash-merge is the sanctioned alternative.
Rebase-merge publishes every commit, so it requires each one to be complete, buildable and reviewed.
A repo that will not hold that bar squashes and records the choice. Switching between the two per PR
is not compliant.

This record decides nothing else in R23. The other branch rules are settled practice, stated in R23
and in [`conventions.md`](../../standard/docs/conventions.md) under "Branch and history".

## Consequences

- `main` reads as finished units, bisectable by commit and revertable one at a time.
- The cost: GitHub's rebase-and-merge mints new SHAs, so signatures do not survive and the landed
  commits were never tested in exactly that form. A merge queue mitigates that.
- A team that only pretends to hold the bar publishes `fix test` onto `main`, which is worse than
  squashing.

## Confirmation

Review, the checkbox in the shipped PR template, and the platform's linear-history protection. No
file in the repo proves a merge-button setting, so `self-verify` cannot see this one.

## Revisit when

GitHub ships semi-linear merge. Or a repo must ship the exact commit CI tested; then a merge queue,
or merge commits read with `--first-parent`, wins on that repo's own record.

## Related

- R7 and R23 in [`standard/SPEC.md`](../../standard/SPEC.md)
- [ADR-035](ADR-035-maintained-release-lines-are-integration-targets.md) - a declared release line is a legal base too
- [Open question: rebase-merge](../open-questions/rebase-merge.md)
- [ADR-001](ADR-001-decision-record-policy.md) - records policy
