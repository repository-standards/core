# ADR-008: The standard repo separates three zones - repo-own, source, shipped

| | |
| --- | --- |
| **Status** | Accepted (2026-07-22); zone mechanics revised by ADR-014 - zones 2 and 3 merged into the single `standard/` tree; stacks clause revised by ADR-016 - per-technology overlays became satellite repos |
| **Date** | 2026-07-21 |
| **Author** | Łukasz Bodurka |
| **Tags** | structure, repo-layout, dogfood |

## Context

The repo's pitch is structure that agents can navigate, and a 2026-07-21 review found it
failing that itself. There was no root `AGENTS.md`. Marketing pages and drafts sat loose in
the root. Source directories such as `github/` and `claude/` collided with the dot-directories
of a normal repo. Nobody could tell this repo's own life from the standard's source, or either
from the shipped skeleton.

## Options considered

- **A - Keep the flat root and document it.** Cheapest, but `github/` next to `.github/` stays
  confusing.
- **B - Three explicit zones, with the source grouped under one directory.** Costs one
  migration PR of pure churn.
- **C - Merge the source into `dist/`.** Rejected here because templates and filled examples
  seemed to need two forms. ADR-014 later measured that and took this route.

## Decision

**Option B.** Three zones: (1) the repo's own life, (2) the standard's source under one
directory, (3) `dist/`, build output that nobody edits by hand. The root `AGENTS.md` is the
map. Working and idea notes live outside the repo.

Added 2026-07-22: technology never leaks into the universal core. It ships separately, per
technology.

Two parts were revised:

- [ADR-014](ADR-014-one-authored-tree.md) merged zones 2 and 3 into the single `standard/`
  tree.
- [ADR-016](ADR-016-stacks-are-satellite-repos.md) moved per-technology overlays to satellite
  repos.

## Consequences

- An agent reads one file and knows where it is, and the root stops collecting strays.
- The migration rewrote many paths and links for no functional gain.

## Confirmation

The root [`AGENTS.md`](../../AGENTS.md) names the zones, and `tools/tree-check.mjs` fails when
repo-own material enters `standard/`. Stray files in the root are caught in review only.

## Revisit when

The regroup breaks external links or consumer expectations, or a monorepo layout proves too
heavy for a docs-first repo.

## Related

- [ADR-005](ADR-005-align-engine-is-a-manifest.md) - the manifest describes the client layout,
  which the zones do not change.
