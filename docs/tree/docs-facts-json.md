The register of facts that are stated in more than one place, and where each one really
lives. `facts-check` reads it and fails when a copy stops agreeing with its source.

> **Example.** The Node version belongs in `.nvmrc`, but the README also says "requires
> Node 22.4.0". You declare both here. Months later someone bumps `.nvmrc` and forgets the
> README - `node scripts/facts-check.mjs` exits 1 and names the stale sentence before the
> pull request merges.

## What it is for

A fact has one home. Sometimes a value must still be repeated - a version in a workflow, a
count in a sentence. An undeclared copy is invisible: the source moves and the copy keeps
asserting the old value. A declared one is checked.

Each entry names the `home` and every `claims` pattern that repeats it. A home is a file's
whole content (`read`), a number of files (`count`), a number of matches in one file
(`countMatches`), or a value captured from a file (`match`).

A pattern that **matches nothing fails too**. A sentence reworded past its pattern is no
longer covered, and silence would look exactly like agreement.

## What it is not for

- **A fact nothing repeats.** There is nothing to declare.
- **A copy you could delete.** Linking to the home beats checking a duplicate. Keep this
  file short.
- **Facts inside binary files.** The check reads text and refuses a binary by name.

## Decisions behind it

- The standard's own version left this register by being stated once, not by being checked
  harder -
  [ADR-056](../decision-records/ADR-056-the-release-tag-is-made-by-ci-and-the-version-is-stated-once.md).
