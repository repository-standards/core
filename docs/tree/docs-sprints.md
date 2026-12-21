One file per sprint: what a team committed to, toward which goal, and who is holding each
piece of work right now.

> **Example.** You say *"let's start a sprint"*. `sprint-open` moves the chosen intents out
> of `docs/backlog.md` into a new file under `docs/sprints/<team>/`, with a goal and a target
> date. If a row is later copied into a second sprint, `scripts/sprint-guard.mjs` fails the
> build: an intent lives in the pool or in exactly one sprint.

## What it is for

Putting "what are we doing right now" in the repository, where the agent and the next
teammate can read it. The guard keeps the board from lying: no intent in two places, and no
`blocked:<id>` pointing at work that is finished or was never there.

## What is inside

Sprint files written from `_template.md`. Rows sit in a table under `## Intents`, with the
id in the first cell and the status in the last - that shape is what the guard reads.
`sprint-close` adds the `## Outcome` and returns unfinished work to the pool.

```markdown
# Dispatch, sprint 4

**Goal:** couriers can be reassigned mid-route without a support call.
**Ends:** 2026-08-15
**Owner:** Maja

## Intents

| id | title | assignee | size | status |
|---|---|---|---|---|
| INV-2 | Reassign an active route | Maja | M | doing |
| INV-3 | Notify the original courier | Piotr | S | blocked:INV-2 |
```

## What it is not for

- The backlog. Everything the repo owes itself stays in `docs/backlog.md`; a sprint holds
  only the slice somebody picked up.
- Solo repos. Sprints arrive with the `scale` profile.

## Decisions behind it

- Sprints live in the repo and bind only at scale -
  [ADR-028](../decision-records/ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md),
  specified in [Work sprints](../../specs/work-sprints/spec.md).
- Forecasts come from measurement; sizes are only the cold start -
  [ADR-029](../decision-records/ADR-029-measurement-forecasts-sizes-only-cold-start.md).
- One current holder, overwritten on reassignment -
  [ADR-030](../decision-records/ADR-030-the-current-holder-is-cycle-state-not-history.md).
