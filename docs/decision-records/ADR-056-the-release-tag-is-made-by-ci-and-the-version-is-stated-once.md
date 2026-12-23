---
status: Accepted
date: 2026-09-02
---

# ADR-056: the release tag is made by CI, and the version is stated only where something reads it

## Context

[ADR-025](ADR-025-the-standard-is-living-latest-is-the-target.md) said what a tag is and not who
makes it. Both existing tags were typed by hand, and nothing noticed a missing one. Meanwhile the
version was declared on nine surfaces, and the landing page stated it five times with one of them
checked. Two of those surfaces sat inside coupled capabilities, so every release fired the
coupling guard and was merged with `--admin`. That trains people to override the guard.

## Options considered

- **Keep tagging by hand.** Rejected: it depends on someone remembering.
- **Tag in a job inside `pages.yml`.** Rejected: that workflow cancels runs in progress. A
  cancelled deploy costs nothing, but a cancelled tag is lost for good.
- **Check that every page states the right version.** Rejected: "the right version appears"
  passes on a page that shows two. One shipped that way.
- **Tag in CI and state the version only where a program reads it.** Chosen.

## Decision

**CI creates the tag.** `.github/workflows/release-tag.yml` runs on every push to `main`, reads
`VERSION`, and tags it if it is not tagged yet.

**The landing reads the newest tag at runtime** from the GitHub API. If the request fails it
shows no version.

**Nothing else states the version**, except `standard/standard.manifest.json`, because
`self-verify` compares it with an adopter's `.standards-version`.

## Consequences

- A release touches `VERSION`, `CHANGELOG.md` and the manifest. None is coupled code, so
  `--admin` stops being the normal way to merge one.
- Tags from `1.0.2` on are authored by `github-actions[bot]`, not the maintainer.
- A visitor who is offline or rate-limited sees no version instead of a stale one.

## Confirmation

`tools/site-check.mjs` fails any version on the landing, with fixtures in
`tools/site-check-test.mjs`. `tools/tree-check.mjs` fails a shipped tree that restates it.
Nothing checks that a tag followed a release.

## Revisit when

- A release reaches `main` and no tag appears. The check for that cannot live in this workflow,
  because a workflow that did not run cannot report it.
- Many visitors see no version because of the API rate limit. Then it is written in at deploy
  time from the same tag list.
- A program that cannot read the manifest needs the shipped tree to state its version.

## Related

- [ADR-047](ADR-047-adoption-ping-is-informed-not-asked-and-minimal.md) - the adoptions badge
  whose runtime fetch this copies.
- [`CONTRIBUTING.md`](../../CONTRIBUTING.md) - how a release is cut.
