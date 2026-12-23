# ADR-064: Roles, modes and job stories replace personas - the gate stays

| | |
| --- | --- |
| **Status** | Accepted (2026-11-12) - supersedes ADR-006 |
| **Date** | 2026-11-12 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, product, specs, roles, job-stories, journeys |

## Context

[ADR-006](ADR-006-personas-are-a-validation-gate.md) made "for whom?" a gate: a spec names who it
serves, and a guard checks the name against a roster. The gate held; the personas on the roster did
not. No spec cited a biography. A persona averages one person's different situations. The need
behind a spec lived one file away, tied to no acceptance criterion.

No source we found measures the alternative against personas. This rests on fit: a roster a guard can
check, and a need a test can prove.

## Options considered

- **A - Keep personas, tighten them.** Rejected: the format still invites the biography and still
  flattens situations.
- **B - Drop the roster, describe the user in each spec.** Rejected: the guard has nothing to check
  against, so an invented user passes.
- **C - Roles, optional modes, job stories in every spec, journeys for key flows (chosen).**
- **D - Full discovery apparatus: opportunity trees, interview repositories.** Rejected: most repos
  will not sustain it.

## Decision

Adopt **Option C**.

- `docs/roles.md` replaces `docs/personas.md`. The roster lists actors and their permissions, with
  no biography. What a role fears and distrusts stays, as a required field.
- `**Serves:**` names a role, optionally with a mode. A mode is not a roster row.
- Every capability spec carries job stories tied to its acceptance criteria (R10 in
  [`SPEC.md`](../../standard/SPEC.md)). Only specs a change touches are held to it.
- The gate itself stays as ADR-006 set it.
- The guard still reads a legacy `docs/personas.md`, and `removedPaths` carries the move. The
  adoption question keeps its id, `adopt.personas`, so recorded answers stay valid.

The rules for modes, portraits and journeys, what the guard lets through, and the sources are in
[Roles, modes and job stories](../method/roles-not-personas.md) and the shipped
[`docs/roles.md`](../../standard/docs/roles.md).

## Consequences

- A spec's trust boundaries can be checked against stated permissions.
- Every adopting repo renames a file, rewrites its roster and adds job stories to each spec as it
  next touches it.
- A journey can drift from the specs it names, and only a reader will notice.
- Modes can grow back into personas. Only the cap of three and review hold that back.

## Confirmation

`scripts/spec-structure.mjs` enforces the role gate and the job-story shape;
`tools/clarify-gate-test.mjs` covers both. `self-verify.mjs` reports a repo still carrying a removed
path. The mode count and "no biography" are review only.

## Revisit when

- Job stories in adopting repos restate the acceptance criteria instead of changing them.
- Specs come back from review with "who is this for" as often as before the change.
- Most repos end up with more modes than roles, or modes that differ only in name.
- Spec Kit or a successor settles on a testable story shape that agents consume better.

## Related

- Supersedes [ADR-006](ADR-006-personas-are-a-validation-gate.md).
- [ADR-003](ADR-003-specs-buildable-not-descriptive.md) - job stories feed the acceptance criteria.
- [ADR-057](ADR-057-a-drafted-artifact-says-so-at-the-top.md) and
  [ADR-058](ADR-058-one-marker-says-a-human-has-not-looked-yet.md) - a roster drafted from the code
  carries the review marker.
- [ADR-052](ADR-052-alignment-tracks-a-provenance-commit-not-a-version-string.md) - `removedPaths`.
