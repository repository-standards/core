# ADR-067: An npm package announces new versions; it never updates

| | |
| --- | --- |
| **Status** | Accepted (2026-12-21); revised by ADR-068 the same day - the package is the only update channel, the watch workflow and the Renovate recipe are removed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka |
| **Tags** | distribution, updates, npm |

## Context

Staying current is a notification, never a lock ([ADR-025](ADR-025-the-standard-is-living-latest-is-the-target.md)).
Until now the notification existed only for an adopter who opted in: the
`standards-update-watch.yml` template or a Renovate custom manager. A pinned devDependency gets
a bump pull request from Dependabot or Renovate with no setup at all, which is the channel most
repositories already watch.

The catch is that this standard is not a library. Moving to a new version means applying a
delta to files the adopter owns, which only the repository's agent can do. A bump that merges
on its own would move the number and leave the tree behind.

A trial on 2026-12-21, with the node stack repository as the adopter and two locally packed
versions, ran the whole cycle: installed and aligned, green; the package bumped as a bot would,
red; `update-to-latest` run on that branch, green.

## Options considered

- **A. No package** (the 2026-08-09 answer of the
  `npm-as-a-channel` open question, closed by ADR-068) - adopters keep opting in to the
  watch workflow. It leaves the most common channel unused.
- **B. A package that updates on install** - a `postinstall` that rewrites the tree. It breaks
  ADR-025 and runs code nobody reviewed on every install.
- **C. A package that announces and checks (chosen)** - `@repositorystandards/core`, pinned
  exactly; its `check` bin fails while `.standards-version` differs from the installed version,
  so the bot's pull request stays red until the agent runs `update-to-latest` on it.

## Decision

C. CI publishes from `VERSION` on every push to `main` that carries a version npm does not have
yet (`.github/workflows/npm-publish.yml`), through npm trusted publishing with provenance; the
`version` in `package.json` is a placeholder, so the version is stated once. The package ships
`standard/`, `skills/` and the `check` bin, with no install hook. `update-to-latest` takes the
installed version as its target when a red `check` started the run, and commits onto the bot's
branch rather than opening a second pull request.

The package is not the update source: the delta is read from the history in a checkout of this
repository, which the package does not carry, and agents are commonly denied reads under
`node_modules/`.

## Consequences

- Every merged pull request here bumps PATCH, so adopters get a bump pull request per merge.
  Bots can group or schedule them; if that proves to be noise, publish on a coarser trigger.
- The first publish is manual: npm accepts a trusted publisher only for a package that exists.
- The node stack follows the same shape as `@repositorystandards/node`, decided in its own
  repository.

## Confirmation

`npm-publish.yml` publishes only a `VERSION` npm does not have, so a published version always
names a tagged release. The `check` bin is the guard on the adopter's side; nothing here tests
it yet beyond the 2026-12-21 trial, so review covers changes to it.

## Revisit when

- Adopters report the one-pull-request-per-merge bump stream as noise they mute rather than act
  on - then publish on a coarser trigger, not per PATCH.
- npm stops offering trusted publishing, or a bump starts reaching adopters without `check`
  running in their CI - then the channel announces without guarding, and C collapses into A.
