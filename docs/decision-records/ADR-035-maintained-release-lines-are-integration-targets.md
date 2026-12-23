# ADR-035: A maintained release line is an integration target, not a stacked branch

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-06 |
| **Author** | Łukasz Bodurka |
| **Tags** | git, workflow, releases, history, backports |

## Context

R23 said every PR must be based on the mainline. It was written to stop work being based on
another open PR's branch, after the
[stacked-PRs case study](../case-studies/stacked-prs-on-a-moving-base.md). As worded, it also
banned an ordinary security backport. R18 had the matching gap: one `## Unreleased` heading for
a fix that ships in several releases.

The 2026-08-04 validation round found this on five independent repositories, among them OpenSSL
with five maintained `REL` branches and Odoo with four supported lines plus master.

An open PR's branch is an unsafe base because it is rewritten when it lands. A release line
never is.

## Options considered

- **Treat multi-line repos as out of scope.** Rejected: backports are ordinary work.
- **Fix it in the method docs only.** Rejected: `SPEC.md` wins over guidance, so the docs would
  contradict the rule they explain.
- **Add a new rule.** Rejected: R23 would go on forbidding what the new rule allowed.
- **Allow any long-lived branch as a base.** Rejected: it reopens the stacked-PR failure. The
  repo has to have declared and protected the line.
- **Declare lines in the manifest and check them.** Rejected for now: a checkout does not show
  which branches a project supports.
- **Widen R23 and R18 to cover declared release lines** (chosen).

## Decision

**A repo may maintain more than one release line, and each declared line is a legal base for a
PR, exactly as the mainline is.** A fix that applies to several lines lands on the mainline
first, then reaches each line as its own PR. Fixing a release line first is how a bug ships
again in the next major. Each line carries its own changelog.

The rules are R23 and R18 in [the spec](../../standard/SPEC.md). The working procedure is in
[conventions](../../standard/docs/conventions.md) and the
[changelog process](../method/changelog-process.md).

## Consequences

- One fix for N supported lines costs N pull requests and N changelog entries.
- R23 is longer, for a clause most adopters will never use.
- Each repo records its supported lines and support window with its branching decision, and
  protects each line on the platform.

## Confirmation

Review only. `self-verify` cannot see which branches a project supports
([self-verify guide](../method/self-verify.md)).

## Revisit when

A platform makes the support window readable from a checkout, so the manifest option becomes
buildable. Or an adopting repo needs a maintained line that is not based on the mainline's
history, such as a vendored fork; this record does not cover that.

## Related

- R23, R18 and R7 in `standard/SPEC.md`.
- [ADR-026](ADR-026-rebase-merge-onto-a-linear-main.md) - extended here, not superseded.
- [ADR-018](ADR-018-history-lives-in-the-changelog.md) - history lives in the changelog.
- Case `SHAPE-06` in [the validation suite](../validation/README.md).
