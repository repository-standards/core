The record of what changed, and the only place in the repo where history piles up. Every
pull request adds its entry under one heading, `## Unreleased`.

> **Example.** A pull request fixes the export timeout. Under `## Unreleased` it adds a
> dated headline and a short paragraph: what was wrong, what it is now, who is affected. It
> does not add a version heading. Later the maintainer turns `Unreleased` into a release.

## What it is for

Keeping every other document about the present. A spec or an architecture page says what is
true now; git holds every past state; this file holds the readable story in between.

It also keeps a release a deliberate act. A pull request describes its change; only the
maintainer cuts a version. `self-verify` checks that the file and its `Unreleased` heading
exist, so there is always somewhere to write.

## What it is not for

- Version headings or version bumps in a pull request. Those belong to the release.
- Ticket ids and internal codes. Say what changed, in words that still make sense in six
  months.
- A second mechanism, such as a folder of per-change fragments.

A repo that ships several release lines, or several separately versioned packages, keeps one
changelog per line or per package - each with its own `Unreleased`.

## Decisions behind it

- History lives here and nowhere else -
  [ADR-018](../decision-records/ADR-018-history-lives-in-the-changelog.md).
- One changelog per publishable unit, never per team -
  [ADR-044](../decision-records/ADR-044-r18-splits-by-publishable-unit-not-by-team.md).
- A pull request writes under `Unreleased` and never touches the version -
  [R18](../../standard/SPEC.md).
