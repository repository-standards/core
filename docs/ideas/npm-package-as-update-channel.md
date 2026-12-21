# The standard as an npm package, so the dependency bot announces new versions

**Status: graduated** (raised by the owner 2026-12-20, decided 2026-12-21 in
[ADR-067](../decision-records/ADR-067-an-npm-package-announces-new-versions.md); made the only
channel by [ADR-068](../decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md),
so the "additive, not a replacement" shape below did not hold - the watch workflow is gone). Re-raises
the `npm-as-a-channel` open question (closed by ADR-068) from a different angle: that entry
weighed npm as a **discovery** channel and said no; this one weighs it as the **update**
channel, which is a different question with different evidence.

## The itch

Staying current is meant to be a notification, never a lock (ADR-025). Today that
notification only exists if the adopter opts into it: enable the `standards-update-watch.yml`
template, or paste the Renovate custom manager for `.standards-version`. Both are extra
setup, both read git tags through a path nobody else uses, and the end-to-end run of the
watch in an adopting repo still has not happened (`LATEST-1`). An adopter who skips that
step never hears that a new version exists.

A repo that has the standard in `package.json` needs none of that. Dependabot, Renovate,
`npm outdated`, `pnpm outdated` and GitHub's dependency graph all see a newer version of a
devDependency with zero configuration specific to us. The notification becomes the bump PR
every JS/TS team already gets for every other package.

## What changed since the 2026-08-09 "no"

- **The timing objection is gone.** That entry's hard blocker was "the standard carries no
  tag, so a package would carry a version ahead of the thing it distributes". There are tags
  now (1.0.34 at the time of writing), made by CI from `VERSION` (ADR-056).
- **The name is still free.** `repository-standards` and `@repository-standards/core` both
  returned 404 from the registry on 2026-12-20. That is a fact about today, not a promise.
- **The question is different.** "Do people find tools on npm" had weak evidence against it.
  "Do JS/TS teams act on dependency bump PRs" needs no evidence-gathering: it is the default
  workflow of the ecosystem.

## Provisional shape

- **One package, version = `VERSION`.** Published by CI from the same tag `release-tag.yml`
  already creates, with npm trusted publishing (OIDC) and provenance, so no token sits in the
  repo and the version is still stated once. No hand-published releases.
- **Adopter pins it exactly** as a devDependency (`"repository-standards": "1.0.34"`), so the
  pin in `package.json` and `.standards-version` say the same thing.
- **A `check` bin closes the second-version-number gap**, which was the strongest objection
  last time. `repository-standards check` fails when the installed package version differs
  from `.standards-version`, with one line telling the agent to run `update-to-latest`. Run
  from the shipped `self-verify` or CI, it turns the bot's bump PR red until the alignment is
  actually done on that same branch: the bot proposes, the agent executes, the PR carries
  both. Drift between the two numbers becomes a failing gate instead of a silent mismatch.
- **No `postinstall`.** Installing must never edit the repo (ADR-025: a notification, not a
  lock), and pnpm 10 blocks lifecycle scripts by default anyway.
- **Possibly the tree itself.** If the package ships `standard/`, `update-to-latest` could
  read the pinned version from `node_modules` instead of fetching over the network, and
  `npx repository-standards init` could replace the `degit` line. Optional; the notification
  works without it.
- **Additive, not a replacement.** Python, Go, Rust and the rest keep the watch workflow and
  the Renovate custom manager. Nobody outside JS/TS is told to install npm. The front door
  stays stack-agnostic; npm is one more door for the repos that already have `package.json`.

## Who it serves

JS/TS adopters, which today is every adopter that exists (the node stack, the showcase, the
owner's own projects). The maintainer too: the bump PRs across adopting repos are the
cheapest available signal of who is actually on which version.

## Unknowns

- **Core or node stack.** The version is the core's, which argues for the core publishing.
  But the only consumers are Node repos, which argues for the node stack recommending it and
  maybe owning the `check` bin.
- **Scoped or unscoped name.** `repository-standards` reads best in `package.json`; the
  `@repository-standards` scope matches the GitHub org and leaves room for
  `@repository-standards/node` later. Claiming either is effectively permanent, so it is the
  owner's call, not an implementation detail.
- **What `check` does in a repo that pins the package but has no `.standards-version`** (never
  aligned): fail and point at `align-to-standards`, or stay quiet.
- **Release cadence vs PR noise.** Every core PR cuts a PATCH (CONTRIBUTING.md), so adopters
  would see many small bumps. Dependabot/Renovate grouping or a weekly schedule may be the
  answer; possibly the shipped config should set it.
- **A stale published version fetching a moved path** (the third objection last time) only
  applies if the package fetches at all; shipping the tree inside the package removes it.

## What would settle it

Owner approval, then one trial before any wider claim: publish from CI on the next tag, add
it to the showcase repo and one real project, and watch one full cycle - bot opens the bump
PR, `check` goes red, `update-to-latest` runs on that branch, `check` goes green, merge. If
that cycle works, this graduates into a backlog intent, a spec for the `check` bin, and an
ADR that supersedes the `npm-as-a-channel` decision.
