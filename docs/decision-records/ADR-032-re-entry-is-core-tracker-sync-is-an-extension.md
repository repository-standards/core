# ADR-032: Re-entering a spec mid-development is core; tracker sync is an extension

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-06 |
| **Author** | bodurkalukasz |

## Context

A spec often changes while its work is in flight, and the loop did not support going back to
it. `spec-plan` regenerated its artifacts wholesale. Task ids are positional and restart each
round, and the Jira bridge keyed sub-tasks by them. A new `T003` for different work matched the
old `[T003]` and was skipped, so work disappeared while the board read complete.

Fixing this with stable ids would put a tracker's concerns into every repo, and most adopters
will never connect a tracker.

## Options considered

- **Content-derived task ids in core.** Rejected: every repo would carry an identity scheme
  whose only consumer is an exporter most of them do not run.
- **A generation marker in the key** (`[R2-T003]`). Rejected: every round would add a fresh copy
  of the same work to the board.
- **Split by who needs it** (chosen). Every adopter needs re-entry; only a repo with a tracker
  needs identity and reconciliation.

## Decision

**Core gains re-entry detection, and only that.** When scaffolding already exists, planning and
task-breaking report what the spec change adds, invalidates and leaves untouched, instead of
overwriting. The rule is in [the spec-engine spec](../../specs/spec-engine/spec.md).

**Tracker sync is an optional extension.** Its keys and fingerprints live in a sidecar,
`specs/<capability>/tracker.json`, never in the spec, the task list or a backlog row. Core does
not read it and its absence is never drift. The contract is in
[tracker-sync](../method/tracker-sync.md).

The bridge still never overwrites an issue it did not create. It reports the divergence and a
human decides.

## Consequences

- A repo with no tracker carries nothing extra.
- Another tracker can be supported without changing core.
- The scaffolding and the sidecar can disagree. The repo wins.
- Sidecars are per capability, so there is no single place to read them all.

## Confirmation

Validation cases `SPEC-22`, `TRACK-20` and `TRACK-21` are re-run against the tree. `self-verify`
on a repo without the sidecar must report the same drift as before the sidecar existed.

## Revisit when

An adopter with no tracker still has to think about the sidecar, or a second adapter cannot be
built without changing core.

## Related

- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - the repo holds intents, the tracker
  holds execution history.
- [Tracking work](../method/tracking-work.md) - the bridge that had the keying defect.
- R13 (scaffolding is ephemeral), R15 (backlog and tracker).
