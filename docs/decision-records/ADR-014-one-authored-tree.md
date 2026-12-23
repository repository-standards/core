# ADR-014: One authored tree - standard/ is the standard, at real-repo paths

| | |
| --- | --- |
| **Status** | Accepted (2026-07-22) |
| **Date** | 2026-07-22 |
| **Author** | Łukasz Bodurka |
| **Tags** | structure, repo-layout, distribution, simplification |

## Context

[ADR-008](ADR-008-standard-repo-three-zones.md) kept a source (`standard/`) and a committed
snapshot (`dist/`), synced by `tools/reflect.mjs`. A 2026-07-22 review measured the cost. Of 78
`dist/` files, 47 were byte-duplicates. Another 27 were hand-maintained twins that nothing
compared, and four live drifts shipped that way. The reason for two trees, template versus
filled example, came to 2-6 lines of link depth per pair. The one hard requirement was that
degit needs some committed tree at real-repo paths.

## Options considered

- **A - Keep the pair.** Nothing to migrate, but every shipped change is paid for twice.
- **B - Author only the identical files in `dist/`.** Leaves the twins, where every drift was
  found.
- **C - Source only, `dist/` built at release.** Loses the degit one-liner from `main` and
  needs 27 hand transforms mechanized first.
- **D - One committed, consumable tree.** Each file is authored once, at the path a client repo
  will have.

## Decision

**Option D.** `standard/` is the single authored, committed tree, at real-repo paths. What you
degit is what we maintain: `npx degit repository-standards/core/standard my-repo`.

- `dist/` and `reflect.mjs` are gone. Where a template and a filled example differed, the
  template ships, with placeholders for what the client writes.
- Repo-own material stays outside the tree. The root [`AGENTS.md`](../../AGENTS.md) maps it.
- `tools/tree-check.mjs` replaces the sync.

ADR-008's zones 2 and 3 merge into one; zone 1 is still the repo's own life.

## Consequences

- Copies cannot drift because there are none, and links in shipped docs resolve in the one
  layout that exists.
- The tree mixes finished files with shells the client fills in, and only the manifest's `adapt`
  field tells them apart. Git history for moved files crosses a rename.

## Confirmation

`tools/tree-check.mjs` runs in CI. It fails on repo-own material in the tree, on a manifest
entry that does not exist, and when the pristine tree fails its own
`self-verify.mjs --skeleton`.

## Revisit when

The tree needs per-client variation that authoring cannot express (then a build step returns for
that slice only), or a second consumable tree appears.

## Related

- [ADR-004](ADR-004-standard-decisions-by-reference.md),
  [ADR-005](ADR-005-align-engine-is-a-manifest.md) - what reaches a client, and the contract
  that lists it.
- [ADR-015](ADR-015-spec-engine-extracted.md) - the engine extraction, made at the same time.
