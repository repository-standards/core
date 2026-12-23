# ADR-016: Technology best practices live in satellite repos, discovered by a registry

| | |
| --- | --- |
| **Status** | Accepted (2026-07-22); standards-range clause revised by ADR-022 - stacks are linked, not version-locked |
| **Date** | 2026-07-22 |
| **Author** | Łukasz Bodurka |
| **Tags** | structure, layer-2, distribution, governance |

## Context

Layer 2 (technology best practices: the Node/TS DECISIONS and the boot-verified starter) lived
in this repo at `stacks/node-ts/`. Two things did not fit. Technology picks change much faster
than the methodology, so a Next major could force a standard release. And the starter needs
running CI, in a repo whose shipped workflows are templates that never run. Only three links
tied the two layers together.

## Options considered

- **A - Keep `stacks/` here.** One clone, but the release clocks collide and the starter's CI stays dead.
- **B - Monorepo of packages.** Two version axes and workspace machinery in one repo.
- **C - One satellite repo per technology, plus a registry in the core.** Chosen.

## Decision

Each technology gets one repo in the `repository-standards` organization, named for the
technology alone. The first is [repository-standards/node](https://github.com/repository-standards/node).
It holds `DECISIONS.md`, a runnable `starter/`, its own CI and `stack.manifest.json`, which uses
the core manifest's schema so the align router and `self-verify` work on both layers.

[`stacks.json`](../../stacks.json) decides what is official. A stack it does not list is not
official, whatever its name. The policy that keeps stacks from multiplying (one per technology,
variants as adoption modes, a named owner and live boot CI or delisting) lives in that file's
`$about`.

Revised 2026-07-29 by [ADR-022](ADR-022-stacks-linked-not-version-locked.md): a stack no longer
declares a range of core versions.

## Consequences

- The core names no technology, and a stack release never moves the standard's version.
- A new technology costs one repo and one registry line.
- The cost: two repos to maintain, cross-repo links instead of relative ones, and a registry only
  the owner merges.

## Confirmation

`stacks.json` lists node, `stacks/` is gone from this repo, and the align router's technology step
reads the registry.

## Revisit when

A second maintainer or organization wants in, because the registry has only a solo-merge gate. Or
stack repos multiply past what one registry file reads cleanly.

## Related

- R20 in [`standard/SPEC.md`](../../standard/SPEC.md) - the two layers and the registry
- [ADR-008](ADR-008-standard-repo-three-zones.md) - its stacks-beside-core clause is superseded by this record
- [ADR-011](ADR-011-one-standard-two-profiles.md) - the `core|scale` axis stacks reuse
- [ADR-014](ADR-014-one-authored-tree.md) - the one tree
