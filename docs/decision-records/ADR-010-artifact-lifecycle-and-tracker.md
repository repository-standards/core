# ADR-010: One artifact lifecycle - permanent vs ephemeral - and the tracker posture

| | |
| --- | --- |
| **Status** | Accepted (2026-07-22), revised by [ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) |
| **Date** | 2026-07-21 |
| **Author** | Łukasz Bodurka |
| **Tags** | lifecycle, ideas, spec-kit, tracker, backlog |

## Context

Three questions kept coming back. Where does an idea live before anyone approves it? Do
`plan.md` and `tasks.md` stay after the feature ships? Where does enabling work go, such as
"ask IT for a token", and in which tracker, when many projects cannot pay for one? They are one
question: which artifacts are permanent, which are ephemeral, and where does each phase live?

## Options considered

- **A - Everything stays in the repo.** Agents read dead scaffolding as context, and git
  already is the history.
- **B - Everything lives in the tracker.** Knowledge leaves the repo and agents lose it.
- **C - Two classes and one bridge.** Living truth in the repo, scaffolding only while active,
  execution state in the tracker.

## Decision

**Option C**, phase by phase:

1. **Idea.** Lives in `docs/ideas/` and mints no records or specs until approved (R14).
2. **Refinement.** A spec carries a status and reaches `ready-to-develop` only through the
   clarify gate (R12, [`specs/README.md`](../../standard/specs/README.md)).
3. **Enabling work.** Anything development needs that is not spec content (tokens, access,
   "agree X with Y") is encoded in spec front-matter (`needs_decision_records`-style keys), and
   the bridge emits it to the tracker as a **blocking Story**. The spec prose never mentions it.
4. **Execution state and history.** Live in the tracker; the repo backlog holds intents (R15).
   GitHub Issues is the default because it is free. Jira and Linear use the same
   [one-way bridge](../method/tracking-work.md), with git as the source of truth.
   [ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) narrows this
   clause.
5. **Close.** Cleanup verifies against the code, not by asking the user, that the work landed.
   Then it removes `plan.md`, `tasks.md` and satisfied enabling keys (R13).

The R-numbers are rules in [`SPEC.md`](../../standard/SPEC.md).

## Consequences

- Agents read only living truth, and a product owner can tell refinement from build-ready work.
- Cleanup has to be reliable, the work history leaves the repo, and a team with no tracker
  needs at least GitHub Issues.

## Confirmation

`scripts/spec/check-spec-clarified.sh` is the clarify gate. `scripts/spec-structure.mjs` warns
about a committed `plan.md` or `tasks.md`, and `spec-reconcile` removes them at close. The
bridge is not shipped, so nothing here confirms phase 3.

## Revisit when

A regulated project needs the full work history in the repo (then an `archive/` overlay, not a
reversal), or the default tracker stops being free.

## Related

- [ADR-008](ADR-008-standard-repo-three-zones.md),
  [ADR-009](ADR-009-skills-lifecycle-vs-transition.md) - zones, and skills that never ship.
- [Enabling work, out of the spec](../case-studies/enabling-work-out-of-the-spec.md)
