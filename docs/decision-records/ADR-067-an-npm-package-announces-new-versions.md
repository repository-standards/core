# ADR-067: An npm package announces new versions; it never updates

| | |
| --- | --- |
| **Status** | Accepted (2026-12-21); revised by ADR-068 the same day - the package is the only update channel, the watch workflow and the Renovate recipe are removed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka |
| **Tags** | distribution, updates, npm |

## Context

Staying current is a notification, never a lock
([ADR-025](ADR-025-the-standard-is-living-latest-is-the-target.md)). Only adopters who set up a
watch workflow or a Renovate manager got that notification. A pinned devDependency gets a bump pull
request from Dependabot or Renovate with no setup.

But this standard is not a library. A new version is a delta to files the adopter owns, and the
repository's agent has to apply it. A bump that merges alone moves the number and leaves the tree
behind.

## Options considered

- **A - No package.** Rejected: the channel most repositories already watch stays unused.
- **B - A package that updates on install.** Rejected: a `postinstall` breaks ADR-025 and runs
  unreviewed code on every install.
- **C - A package that announces and checks (chosen).**

## Decision

C. `@repositorystandards/core` is pinned exactly and has no install hook. Its `check` bin fails
while `.standards-version` differs from the installed version, so the bot's pull request stays red
until the agent runs `update-to-latest` on that branch.

- CI publishes from `VERSION` on every push to `main` that carries a version npm does not have
  (`.github/workflows/npm-publish.yml`), through trusted publishing.
- The package is not the update source. The delta is read from a checkout of this repository,
  because agents are commonly denied reads under `node_modules/`.

Revised 2026-12-21 by [ADR-068](ADR-068-the-npm-package-is-the-only-update-channel.md): the package
is the only channel; the watch workflow and the Renovate recipe are gone. Adopters set it up from
[Staying current](../method/self-verify.md#staying-current).

## Consequences

- Adopters get one bump pull request per published version. When this was decided, every merged pull
  request here bumped PATCH.
- The first publish is manual: npm accepts a trusted publisher only for a package that exists.
- The node stack ships `@repositorystandards/node` the same way, decided in its own repository.

## Confirmation

`npm-publish.yml` publishes only a `VERSION` npm does not have. A trial on 2026-12-21 ran the whole
cycle: aligned and green, bumped and red, updated and green. Beyond that trial nothing here tests
`check`, so review covers changes to it.

## Revisit when

- Adopters mute the bump stream as noise. Then publish on a coarser trigger.
- npm stops offering trusted publishing, or bumps reach adopters without `check` running in their
  CI. The channel then announces without guarding.
