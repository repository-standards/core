# ADR-068: The npm package is the only update channel

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka |
| **Tags** | distribution, updates, npm |

## Context

[ADR-025](ADR-025-the-standard-is-living-latest-is-the-target.md) named the update channel: a
Renovate custom manager on `.standards-version` and a shipped watch workflow, with npm as a
possible later addition. [ADR-067](ADR-067-an-npm-package-announces-new-versions.md) added the
package as a third channel beside the other two. Three channels means three things to document,
test and keep honest, and the watch has never had an end-to-end run in an adopting repo, while
the package cycle (bump, red `check`, `update-to-latest`, green) was run on the day it shipped.

## Options considered

- **A. Keep all three** (ADR-067 as accepted) - the package recommended, the watch and the
  Renovate recipe as the fallback. Every adopter keeps a weekly workflow nobody has proved, and
  the docs keep describing three ways to hear one fact.
- **B. The package only (chosen)** - remove the watch workflow and the Renovate recipe.
- **C. The watch only** - drop the package. It throws away the channel every JS/TS repository
  already reads, and the only one whose cycle has been shown working.

## Decision

B. Tracking new versions goes through `@repositorystandards/core`, pinned exactly as a
devDependency, with `npx repository-standards check` in CI (ADR-067's mechanism, unchanged).
`standards-update-watch.yml` leaves the shipped tree through the manifest's `removedPaths`
(since 1.0.38), so `update-to-latest` deletes it from adopters; the Renovate custom-manager
recipe is no longer documented. Adoption still needs no npm - a repo that adopts without the
package gets **no notification** and is as current as its last deliberate update, and the docs
say so plainly.

This revises point 4 of ADR-025 (which channel) and ADR-067's "Context" claim that the package
sits beside the other two; neither record's other decisions change.

## Consequences

- A repository without a `package.json` is not told about new versions. That is accepted, not
  worked around: it can still run `update-to-latest` on its own cadence.
- Existing adopters migrate once: `docs/method/self-verify.md`, "Moving from the watch
  workflow", is the procedure, and the `removedPaths` note points at it.
- This closes two open questions. `npm-as-a-channel` (should there be a package at all) is
  answered yes. `staying-current` doubted that a version-based channel can follow a standard
  that lives on `main`; that gap has closed in practice, since every merged pull request in the
  standards repository now cuts a PATCH and CI publishes it, so no change to `main` goes
  unannounced. What a version still does not say is whether its change matters to a given
  adopter - the update's own summary answers that, not the channel. Both entries are deleted;
  their deliberation stays in git history.

## Confirmation

`self-verify` reads `removedPaths` unconditionally, so an adopter who updates past 1.0.38 and
keeps the watch file is told to delete it. `tree-check` fails if the file returns to the
shipped tree without a manifest entry.

## Revisit when

- A repository without npm asks to be notified and running `update-to-latest` on a cadence is
  not enough for it - then a stack-neutral channel comes back as its own decision.
- ADR-067's own revisit conditions fire (trusted publishing gone, or bumps reaching adopters
  without `check` in CI).
