The machinery behind the `/spec-*` skills: the gate that decides whether a spec may move
on, the setup scripts for a plan and a task list, and the templates those are written from.

> **Example.** You tell the agent to plan a feature whose spec still has an open
> `[NEEDS CLARIFICATION` marker. `/spec-plan` calls `setup-plan.sh`, which runs
> `check-spec-clarified.sh` first. The gate fails, no plan is written, and the agent comes
> back to you with the question instead of guessing the answer.

## What it is for

Stopping work from starting on a spec that is not settled. A plan built on an open question
is a plan built on a guess, and the guess ends up in code. The gate passes only when the
spec has its `## Clarifications` section, no open `[NEEDS ...` markers, and an
`## Open questions` section that says there are none.

You do not run these scripts yourself. The skills are the interface.

## What is inside

## What it is not for

Your own scripts - those live in `scripts/`. A local edit in this folder is a fork the next
update has to merge.

The code here is adapted from GitHub's Spec Kit and keeps its MIT licence in
`scripts/spec/LICENSE`. Each place the standard changed it carries a `PATCHED` comment.

## Decisions behind it

- The engine is extracted and vendored, not installed -
  [ADR-015](../decision-records/ADR-015-spec-engine-extracted.md).
- The clarify gate, and plan and task files as short-lived scaffolding -
  [ADR-010](../decision-records/ADR-010-artifact-lifecycle-and-tracker.md).
- Specified in [Spec engine](../../specs/spec-engine/spec.md).
