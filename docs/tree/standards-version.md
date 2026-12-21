One line with one version number: the state of the standard this repository last aligned
to. A bookmark, not a pin.

> **Example.** A dependency bot opens a pull request bumping `@repositorystandards/core`.
> `npx repository-standards check` keeps that pull request red until you say *"update me to
> the latest standard"*. `update-to-latest` reads this file, applies only what changed since
> that version, and writes the new number.

## What it is for

Making an update a delta, not a re-scaffold. The update starts from the version recorded
here, so it touches only what the standard changed and leaves your own choices alone.

It also keeps the record honest. `self-verify` fails when the file is missing, is not in
`x.y.z` form, or disagrees with the version in `standard.manifest.json`.

## What it is not for

- Staying on an old version. The standard is living and latest is the only target.
- Editing by hand. The adoption and update skills write it; a number you did not actually
  align to makes the next delta wrong.
- Proof of compliance. It says what you aligned to; `self-verify` says whether you still
  comply.

## Decisions behind it

- The standard is living and latest is the target -
  [ADR-025](../decision-records/ADR-025-the-standard-is-living-latest-is-the-target.md).
- A new version is announced through the npm package, and moving to it stays a decision
  with a diff -
  [ADR-068](../decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md).
