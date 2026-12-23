# ADR-051: Closing a backlog row is a relocation, not a deletion

| | |
| --- | --- |
| **Status** | Accepted (2026-08-13) |
| **Date** | 2026-08-13 |
| **Author** | Łukasz Bodurka |
| **Decided by** | Łukasz Bodurka |
| **Tags** | methodology, backlog, verification |

## Context

The standard said when a backlog row may close, and in one aside said where it goes: "drop `done`
rows on release, or let the Backlog.md tool archive them". Nothing here has ever run that tool,
so in practice the rule was to delete. The 0.9.0 release cut (`bb1a3f3`) deleted seventeen closed
rows from this repository.

Closed rows often hold the only copy of a finding. A row that ends in "correct as built" makes no
commit, so the changelog never mentions it. People sense this and leave finished rows open, and
the list stops being true.

## Options considered

- **A. State the deletion rule more firmly.** Rejected: deletion is why people do not close rows.
- **B. Require the Backlog.md tool.** Rejected: it puts a third-party CLI between adopters and
  their own markdown, and it moves the row without placing its content.
- **C. Leave closed rows in the file and hide them in the dashboard.** Rejected: agents and
  developers read the file, not the view.
- **D. Closing a row moves it.** Chosen.

## Decision

**A row does not close until its content has somewhere else to be. Then the row moves to one
file, `docs/backlog-archive.md`, with a `where` cell that names what the content became.** A row
whose content cannot be placed was not done.

Who moves rows, when, and which statuses do not archive is in
[`standard/docs/backlog.md`](../../standard/docs/backlog.md).
`standard/scripts/backlog-archive-check.mjs` enforces it.

Revised 2026-08-19 by [ADR-053](ADR-053-the-backlog-view-does-not-carry-the-archive.md): closed
rows no longer have to be reachable in the dashboard view.

## Consequences

- The release cut gains a step that needs judgment.
- The archive can rot quietly. The guard proves that a `where` file exists, not that it still
  holds the finding.
- It narrows ADR-018, which gives history one home. The changelog says what shipped. The archive
  says what happened to a row.

## Confirmation

`tools/backlog-archive-check-test.mjs` covers each refusal and each exemption, and the guard runs
in CI. Nothing confirms that a `where` target still discusses the finding.

## Revisit when

- A sample of `where` pointers in a real adopter's archive shows more than a small share leading
  to files that no longer discuss the finding.
- The archive grows as unreadable as the backlog was. Then it splits at its release headings.

## Related

- [ADR-018](ADR-018-history-lives-in-the-changelog.md) - one home for history, narrowed here.
- [ADR-046](ADR-046-backlog-is-the-one-index-open-questions-and-ideas-get-a-type.md) - why a
  `decided` open question does not archive.
- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - the repository holds intents, the
  tracker holds execution history.
- [ADR-028](ADR-028-work-cycles-live-in-the-repo-and-bind-only-at-scale.md) and
  [ADR-041](ADR-041-the-bounded-period-of-work-is-called-a-sprint.md) - sprints.
- [ADR-038](ADR-038-adopted-percentage-is-structural-substance-is-judgment.md) - why the guard
  stops at structure.
- R15 and R18 in [`standard/SPEC.md`](../../standard/SPEC.md).
