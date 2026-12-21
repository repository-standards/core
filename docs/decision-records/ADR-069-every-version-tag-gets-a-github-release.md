# ADR-069: Every version tag gets a GitHub Release

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | distribution, releases |

## Context

"No tags until 1.0" was set when nothing here was stable. Since 1.0 every merged pull request
cuts a PATCH, `release-tag.yml` tags it and CI publishes the npm package, so the tags exist.
What still does not exist is a GitHub **Release**: zero are published. The GitHub Actions
Marketplace requires one, and the spec-kit community catalogs expect a release asset URL, so
the strongest discovery channel available is closed by a gap nobody decided.

## Options considered

- **A. Keep tags only.** Name the closed channels and leave them closed. Costs the one catalog
  whose bar this project can clear today.
- **B. A Release for every tag, created by the same workflow (chosen).**
- **C. Releases only for hand-picked versions.** Puts release on a maintainer's memory, the trade
  `release-tag.yml` exists to refuse.

## Decision

B. `release-tag.yml` creates a GitHub Release for the version it tags, notes taken from the
tag message, and backfills one when the tag exists but the Release does not. A Release
asserts exactly what the tag and the npm version already assert - this is the state of `main`
at that version - and nothing about stability beyond that. It is not marked "latest" by hand.

## Consequences

- Channels that need a Release (the Actions Marketplace, spec-kit's catalogs) stop being gated
  on policy.
- Older tags stay without a Release; only versions tagged or re-run after this land get one.

## Confirmation

The workflow step is idempotent and fails loudly when `gh release create` fails, so a missing
Release shows as a red run on `main`, not a silent gap.

## Revisit when

A channel that reads Releases turns out to need more than a tag-backed Release (assets, a changelog body, a stability label), or GitHub changes what a Release is for the Marketplace. Either reopens what the Release carries, not whether it exists.
