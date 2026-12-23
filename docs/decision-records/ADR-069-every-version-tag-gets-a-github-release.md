# ADR-069: Every version tag gets a GitHub Release

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | distribution, releases |

## Context

"No tags until 1.0" was set when nothing here was stable. Since 1.0 `release-tag.yml` tags every
version and CI publishes the npm package, but no GitHub Release exists. The GitHub Actions
Marketplace requires one, and the spec-kit community catalogs expect a release asset URL. Those
channels are closed by a gap nobody decided.

## Options considered

- **A - Keep tags only.** Rejected: it costs the one catalog whose bar this project can clear today.
- **B - A Release for every tag, created by the same workflow (chosen).**
- **C - Releases for hand-picked versions.** Rejected: it relies on a maintainer's memory, which
  `release-tag.yml` exists to avoid.

## Decision

B. `release-tag.yml` creates a GitHub Release for the version it tags, with notes from the tag
message. If the tag exists and the Release does not, it backfills the Release.

Revised 2026-12-23: the notes are the version's section of `CHANGELOG.md`, and the title when that
section is empty. A title-only Release said nothing the tag did not.

A Release asserts what the tag and the npm version already assert: this is `main` at that version.
It says nothing more about stability, and nobody marks it "latest" by hand.

## Consequences

- Channels that need a Release stop being gated on policy.
- Older tags stay without one. Only versions tagged or re-run after this lands get a Release.

## Confirmation

The workflow step is idempotent and fails when `gh release create` fails, so a missing Release shows
as a red run on `main`.

## Revisit when

A channel that reads Releases needs more than a tag-backed one (assets, a changelog body, a
stability label), or GitHub changes what the Marketplace needs from a Release. Either reopens what
the Release carries, not whether it exists.
