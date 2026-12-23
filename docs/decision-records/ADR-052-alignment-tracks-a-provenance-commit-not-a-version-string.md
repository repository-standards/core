# ADR-052: Alignment tracks a provenance commit, not a version string

| | |
| --- | --- |
| **Status** | Accepted (2026-08-18) |
| **Date** | 2026-08-18 |
| **Author** | Łukasz Bodurka |
| **Tags** | manifest, update-to-latest, self-verify, drift |

## Context

`.standards-version` was the only record of where a repository last aligned. `main` can carry
unreleased changes under a version number, so one version can name several trees, and looking the
commit up from it became ambiguous. Separately, when the standard removed a path, nothing checked
that an adopter removed it too. A stale file stayed forever.

## Options considered

- **Keep deriving the commit from the version.** Rejected: that lookup is what broke.
- **Store a hash of the shipped tree.** Rejected: it identifies the state but does not locate it,
  and `git diff` needs two refs.
- **Generate the removed paths from a diff between releases.** Rejected: a diff cannot tell
  "removed" from "renamed" or "moved to another profile", and a wrong entry would fail every
  adopter's CI.
- **Record the commit, and keep a list of removed paths by hand.** Chosen.

## Decision

Two additions to the manifest:

- **`provenanceCommit`** - the full SHA of the standards commit the repository last aligned to.
  The update skill writes it on every successful run and computes the next delta from it. The
  first run fills it once from the version string. The skill is renamed from `update-to-version`
  to `update-to-latest`, because the target was always the latest. `.standards-version` stays as
  the bookmark people read.
- **`removedPaths`** - an append-only list of `{ path, since, note }`, maintained by hand at
  release time. `self-verify` reports drift when a listed path still exists. Only a recorded
  exception waives it.

## Consequences

- An update is computed from the tree a repository really has, and a missed removal fails CI.
- Someone can forget a `removedPaths` entry at release time.
- The one-time lookup from the version string stays in the skill after every repository has used
  it.

## Confirmation

`self-verify.mjs` fails a repository that carries a listed path without an exception.
`update-to-latest` reads `provenanceCommit` first and uses the version lookup only when the field
is missing. That second part is review only.

## Revisit when

The version lookup finds no matching commit for a legitimately old repository. The fallback then
needs a documented failure mode.

## Related

- [ADR-004](ADR-004-standard-decisions-by-reference.md) - the exceptions mechanism that waives a
  `removedPaths` entry.
