# Arriving from repolinter

[repolinter](https://github.com/todogroup/repolinter) asserted repository shape from a
`repolinter.json` ruleset and ran in CI. It was archived on 2026-02-06; its README says only
that the project has been archived. This page maps its rules onto this standard, says how to
move a repo across, and says what this project does differently - including where it does not.

## Rule mapping

| repolinter rule | Here | Notes |
|---|---|---|
| `file-existence` | a `files[]` entry, `required: true`, with `altPaths` for accepted alternates | `self-verify` lists directories rather than asking the filesystem, so the case a rule names is the case the repo must carry on every platform. An `altPaths` segment of `*` matches one directory name (`packages/*/vitest.config.ts`). |
| `directory-existence` | a `files[]` entry naming a directory | |
| `file-not-exists` | `removedPaths` (ADR-052) | Fails a repo that still has a listed path; waivable only through a recorded exception. |
| `file-contents` | `sections[]` (a required heading) or `requiredKeys` on a `merge` entry | Presence of a heading or key, never a free regex. A content rule that needs a pattern is a guard script. |
| `file-not-contents` | no general equivalent | Secrets: the shipped `gitleaks` workflow. Anything else is a guard script in the repo or a stack. |
| `file-hash` | `sha256` on a `copy` entry | Per file, or one hash per member of a directory; CRLF normalised. |
| `file-hashes-not-exist` | none | |
| `file-starts-with` | none in core | A licence-header check belongs in a stack (ADR-070). |
| `file-type-exclusion`, `large-file` | none in core | Stack or repo guard. |
| `file-no-broken-links` | none shipped | The standards repo checks its own links; adopters do not get that guard. |
| `git-grep-commits`, `git-grep-log` | none in core | Commit-message rules come through a stack with `commitlint` (ADR-070). |
| `git-list-tree`, `git-working-tree` | built into the files check | A required file that exists on disk but is git-ignored and untracked is a FAIL, because a fresh clone would not have it. |
| `license-detectable-by-licensee`, `apache-notice`, `best-practices-badge-present` | none | Out of scope: the standard does not pick a licence or a badge. |
| `json-schema-passes` | `requiredKeys` (presence only) | Full schema validation is not done. |

| repolinter concept | Here |
|---|---|
| `level: error` / `warning` / `off` | `required: true` / `required: false` / a recorded `exceptions[]` entry with a `reason` |
| axioms (`linguist`, `licensee`, `packagers`) and `where` conditions | the profile (`core` or `scale`) and a stack manifest per technology, chosen once at adoption rather than detected on every run |
| fixes (`file-create`, `file-modify`, `file-remove`) | the `align-to-standards` and `update-to-latest` skills: an agent applies the change in a branch and a person reviews it, nothing is rewritten in CI |
| `github-issue-create` | a row in `backlog.md` |
| remote ruleset (`--rulesetUrl`) | the manifest copy in the repo, pinned by `.standards-version` and moved by `update-to-latest` |

## Moving a repo across

1. Keep `repolinter.json` until the end; it is the list of what the repo already promised.
2. Run the transition skill (`align-to-standards`) from a checkout of the standards repo. It
   writes the manifest copy, the pin and the first specs.
3. For each rule in `repolinter.json`, find its row above. Where the mapping is "none", decide
   whether it was earning its place: keep it as a guard script under `scripts/`, or drop it
   and say so in a decision record.
4. Run `node scripts/self-verify.mjs` until drift is 0, then delete `repolinter.json` and its
   workflow in the same pull request.

## What is different, and what is not

repolinter checked that files existed and contained the right text. Most of what this standard
asks for cannot be checked that way: whether a capability's spec moved with its code, whether
a decision names what would reopen it, whether the backlog still says what the repo owes. The
guards here check those links between files, and the skills do the work that produces them, so
the standard is something an agent follows, not only a report it fails.

It is also distributed differently: an exact-pinned npm package and a manifest copy in each
repo, so a change to the standard reaches an adopter as a bump pull request that stays red
until the delta is applied.

None of that is protection against the way repolinter ended. It had an organisation behind it
and was archived anyway; the Ministry of Justice's `github-repository-standards` went the same
way in 2023. This project has one maintainer, which is a weaker position than either. What it
can do is stay small enough to be finished: no runtime service, no dashboard that needs
hosting, guards that need Node and `jq` and nothing else (ADR-070), so a repo that adopted it
keeps working at its pinned version if nobody ever ships another one.
