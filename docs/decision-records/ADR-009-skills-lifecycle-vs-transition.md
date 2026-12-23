# ADR-009: Skills are lifecycle or transition - and transition skills never ship

| | |
| --- | --- |
| **Status** | Accepted (2026-07-22) |
| **Date** | 2026-07-21 (revised 2026-07-22 while Proposed) |
| **Author** | Łukasz Bodurka |
| **Tags** | skills, dist, lifecycle, adoption |

## Context

The skills are two kinds of thing. Some are the way of working: a repo runs `spec-impact` or
`pre-pr-review` on every change. Others only get a repo **to** the standard:
`align-to-standards`, `onboard-repo`, `modernize`, `greenfield-start`. At first all thirteen
shipped together, so an aligned repo carried conversion machinery presented as daily process.
`greenfield-start` runs before the target repo exists, so it cannot be a file inside it.

## Options considered

- **A - No distinction.** Simplest, but every aligned repo carries the scaffolding forever.
- **B - Transition skills never ship.** An agent runs them from a checkout of the standard,
  pointed at the target repo.
- **C - Ship both, then clean up once aligned.** Ships debris in order to delete it, and needs
  a reliable cleanup to do so.

## Decision

**Option B.**

- **Lifecycle skills ship and stay.** They serve recurring work, including updating to a newer
  version of the standard.
- **Transition skills never ship.** They live in this repo's `skills/` and run in the agent's
  context when a user points a repo at the standard.

The current members of each class are listed in the root [`AGENTS.md`](../../AGENTS.md). The
sets changed on 2026-07-22 with [ADR-014](ADR-014-one-authored-tree.md) and
[ADR-015](ADR-015-spec-engine-extracted.md); the class rule did not.

## Consequences

- A target repo holds only what it keeps, with no cleanup logic.
- A transition needs the standard repo reachable. An air-gapped repo has to bring a checkout
  along.

## Confirmation

`tools/tree-check.mjs` fails if a transition skill enters the shipped tree. `self-verify` warns
when it finds one in a consuming repo.

## Revisit when

A real air-gapped adoption appears, or skills gain a plugin distribution, so that nothing may
need shipping in the tree. The plugin exists since
[ADR-074](ADR-074-the-claude-code-plugin-is-this-repository.md), which weighed this clause and
kept the split.

## Related

- [ADR-008](ADR-008-standard-repo-three-zones.md) - the zones this applies to skills.
- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - the same question for plans, tasks and
  ideas.
