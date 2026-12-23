# ADR-068: The npm package is the only update channel

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka |
| **Tags** | distribution, updates, npm |

## Context

[ADR-025](ADR-025-the-standard-is-living-latest-is-the-target.md) named two update channels, a
Renovate manager and a shipped watch workflow.
[ADR-067](ADR-067-an-npm-package-announces-new-versions.md) added the npm package as a third. Three
channels are three things to document and test. The watch never had an end-to-end run in an adopting
repo; the package cycle ran on the day it shipped.

## Options considered

- **A - Keep all three.** Rejected: every adopter keeps a weekly workflow nobody has proved.
- **B - The package only (chosen).**
- **C - The watch only.** Rejected: it drops the one channel shown working, which every JS/TS
  repository already reads.

## Decision

B. New versions are announced through `@repositorystandards/core`, with ADR-067's mechanism
unchanged. `standards-update-watch.yml` leaves the shipped tree through `removedPaths` (since
1.0.38), and the Renovate recipe is no longer documented.

Adoption still needs no npm. A repo without the package gets no notification, and
[Staying current](../method/self-verify.md#staying-current) says so.

This revises point 4 of ADR-025 (which channel) and ADR-067's claim that the package sits beside the
other two. Nothing else in either record changes.

## Consequences

- A repository without a `package.json` never hears about new versions. That is accepted: it can run
  `update-to-latest` on its own cadence.
- Existing adopters migrate once, following
  [Moving from the watch workflow](../method/self-verify.md#moving-from-the-watch-workflow).
- A version number does not say whether its change matters to a given adopter. The update's own
  summary does.

## Confirmation

`self-verify` reads `removedPaths` unconditionally, so an adopter past 1.0.38 who keeps the watch
file is told to delete it. `tree-check` fails if the file returns to the shipped tree without a
manifest entry.

## Revisit when

- A repository without npm asks to be notified, and running `update-to-latest` on a cadence is not
  enough for it.
- ADR-067's own revisit conditions fire.
