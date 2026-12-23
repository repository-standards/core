# ADR-005: The align/update engine reads a versioned manifest, not just prose

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-07 |
| **Author** | Łukasz Bodurka |
| **Tags** | methodology, align-engine, distribution |

## Context

Aligning and updating a repo were prose skills an agent interprets. The same repo and the
same version could end up different on each run. "How far behind is this repo?" had no
number. An update meant re-reading the changelog and working out what changed.

## Options considered

- **A - Prose skills only.** No new artifact, but none of the three problems goes away.
- **B - A declarative manifest the skills read.** Each version ships data: the files,
  sections, guards and decisions an aligned repo must have, each with a rule for how it
  arrives.
- **C - An executable migration script per version.** Precise, but brittle across real repos
  and tied to a stack. A script cannot reconcile a brownfield repo the way an agent can.

## Decision

**Option B.** Each version ships
[`standard.manifest.json`](../../standard/standard.manifest.json), and align, update and
`self-verify` all read it.

- **Drift** is the number of manifest entries the repo fails.
- **An update** is planned from the difference between two versions' manifests.
- **A deviation** is a recorded exception in the manifest, so an update does not overwrite it.

Revised 2026-08-18 by [ADR-052](ADR-052-alignment-tracks-a-provenance-commit-not-a-version-string.md):
an update is measured from the recorded commit, as the file diff between the two trees. The
manifest diff is an index to it.

The manifest is data and belongs to Layer 1; any runner is Layer 2. The skills keep their
judgment about adapting to the stack. The manifest gives them a list to work from.

## Consequences

- Drift can be compared across a fleet, and `self-verify` has one list instead of a
  hardcoded copy.
- The schema has to be designed, versioned and kept in step with the standard. Skills and
  `self-verify` read it on every run, so it cannot rot unnoticed.

## Confirmation

`self-verify.mjs` checks a repo against every entry of its manifest and reports drift as a
number. A mismatch between the pinned version and the manifest fails.

## Revisit when

- The manifest becomes as hard to maintain as the prose it replaced. Then go back to A for the
  parts that resist description.
- A Copier-style 3-way merge makes adapt-aware migrations cheap enough to reconsider C.

## Related

- [ADR-004](ADR-004-standard-decisions-by-reference.md) - decisions reach clients by
  reference.
- [ADR-052](ADR-052-alignment-tracks-a-provenance-commit-not-a-version-string.md) - what an
  alignment is measured from.
- [`self-verify`](../method/self-verify.md)
