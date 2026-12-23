# ADR-036: A retired spec is frozen against extension, not against correction

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-06 |
| **Author** | bodurkalukasz |

## Context

A retired capability keeps its spec as the record of what was built. Nothing said what happens
when a later change makes a sentence in that spec false, such as a renamed enum or a dropped
table. `spec-update` said not to touch a retired spec, `spec-reconcile` said to resolve the
contradiction, and `spec-impact` never noticed that a ripple target was retired. A false
retired spec had no legal path, which broke R4.

`retired` was meant to stop a capability being extended back into life. It was being read as
freezing the file's text.

## Options considered

- **Freeze the file and note the contradiction elsewhere.** Rejected: a wrong document stays as
  the repo's current truth, and readers stop trusting all of it.
- **Reopen the capability.** Rejected: retirement is a recorded decision and must not be undone
  as a side effect of a rename.
- **Delete the stale section.** Rejected: the contract section is most of the reason to keep the
  file.
- **Frozen against extension, open to correction** (chosen).

## Decision

**`retired` freezes behaviour, not truth.** A retired spec never gains behaviour; a new need in
that area is a new capability. It is corrected when a later change makes a statement false, in
the pull request that falsified it. The correction says what the capability did and what
superseded it, and `Status` stays `retired`. If it cannot be written without deciding something,
it is not a correction, and the record comes first (R5).

The three skills carry the procedure, and so does the retirement note in
[the capability spec template](../../standard/specs/capability-spec.template.md).

## Consequences

- The case has one answer instead of three.
- Retired specs are now in scope for the ripple search, which is extra work on changes to shared
  contracts.
- Only judgment separates a correction from an extension.

## Confirmation

Review only, plus the three skills naming the same path. There is no guard on purpose: no check
can tell a correction from an extension by reading a diff.

## Revisit when

Corrections to retired specs start carrying new `MUST`s, so the retired file grows instead of
staying pinned to history.

## Related

- R4 (documents are living), R5 (a contestable choice is a record), R11 (code and spec move
  together).
- `standard/.claude/skills/spec-impact`, `spec-update`, `spec-reconcile` - the three that
  disagreed.
