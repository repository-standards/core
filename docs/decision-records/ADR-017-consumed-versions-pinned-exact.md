# ADR-017: Everything a repo consumes is pinned exact

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-29 |
| **Author** | Łukasz Bodurka |
| **Tags** | supply-chain, dependencies, reproducibility |

## Context

Package ranges, `latest`, floating image tags and actions tracked by branch all move under a repo
without a commit. Local, CI and production can then run different graphs, and a compromised
upstream release arrives on its own. The standard had a seven-day release-age cooldown but said
nothing about pinning, so a repo could honor the cooldown while its resolved graph still floated.

## Options considered

- **Ranges plus a committed lockfile.** Images, actions and runners have no lockfile, so half the surface still floats.
- **Pin only production dependencies.** Dev tooling and CI are where supply-chain attacks land first.
- **Pin exact everywhere.** Chosen.

## Decision

Everything a repo consumes is pinned exact and moves only by an explicit diff: dependencies,
overrides, container images, CI runners and actions. The rule, with the cooldown and its security
exception, is R21 in [`standard/SPEC.md`](../../standard/SPEC.md). How a package manager enforces it
belongs to the stack repos.

## Consequences

- The same commit resolves to the same graph everywhere, and every upgrade is a reviewable diff.
- The cost: someone has to run dependency updates regularly, or the repo ages in place. Update
  diffs are larger and noisier.

## Confirmation

Review: an update PR shows exact-to-exact diffs and nothing else floats. Stack repos may add a lint
that rejects ranges and floating tags, and may enforce the cooldown in the package manager.

## Revisit when

An ecosystem a repo consumes accepts only ranges. Or lockfile-plus-range tooling becomes reliable
across the whole surface, images and CI included.

## Related

- R21 in [`standard/SPEC.md`](../../standard/SPEC.md)
- [`standard/docs/PRINCIPLES.md`](../../standard/docs/PRINCIPLES.md) - exact versions and the cooldown
- [ADR-016](ADR-016-stacks-are-satellite-repos.md) - where per-stack mechanics live
