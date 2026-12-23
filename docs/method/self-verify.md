# Proving it, and staying current

A repo that follows the standard records the version it last aligned to in
`.standards-version`. `self-verify` is how it proves it still meets that version. It runs
after adopting, after updating, and in CI on every pull request, with the same pass or fail
each time.

It gives you one number: **drift**. Drift 0 means the repository has the shape the standard
describes. This page says what that number covers and, just as plainly, what it does not.

## Running it

```
node scripts/self-verify.mjs                    # the gate: exits 1 on any failure
node scripts/self-verify.mjs --warn             # report only, for local runs
node scripts/self-verify.mjs --version <x.y.z>  # also check the recorded version equals this
node scripts/self-verify.mjs --json             # the same verdict as one JSON object
```

It reads `standard.manifest.json`, the standard describing itself at the version you
aligned to, and checks the repo against every entry. No network is needed.

## What it checks

- **The version.** `.standards-version` exists, is well-formed and equals the manifest's
  version.
- **Files.** Every required file, or one of its allowed alternative paths, exists. Names are
  matched with case, so `readme.md` does not pass for `README.md` on any machine.
- **Content the standard owns.** Files you copy unchanged, like the skills and the guards,
  are compared against a hash in the manifest. A skill that went missing or a guard with a
  block deleted is drift.
- **Keys in merged files.** Where a file mixes your settings with the standard's, the keys
  the standard needs must be present. The values are yours.
- **Sections.** Required headings are there, such as `Altitude` in `AGENTS.md`.
- **Guards.** The static guards pass, such as `scripts/spec-structure.mjs`. The coupling
  guard, `scripts/spec-guard.mjs`, runs in CI on the pull request diff and is part of the
  same gate.

If a `stack.manifest.json` sits beside the core manifest, its entries land in the same
number.

## What the number does not say

Drift 0 is the floor, not the ceiling. Read it with these limits in mind.

**It measures shape, not use.** A fresh tree with no capability spec written can reach
drift 0. When that happens the verdict line says so next to the number.

**The percentage is not a grade.** It answers "how much of the manifest is present here",
never "how good is this repository". Files you write yourself, like `AGENTS.md`,
`docs/PRODUCT.md`, `docs/roles.md`, `docs/ARCHITECTURE.md` and `SECURITY.md`, have nothing
to be compared against, so they score on presence
([ADR-038](../decision-records/ADR-038-adopted-percentage-is-structural-substance-is-judgment.md)).

**Empty files raise a warning, not drift.** A file with only headings, a `TODO`, or
leftover `{{TOKENS}}` is flagged and counted in the verdict line. Whether what you wrote is
any good is not something a script can score.

**Without a manifest it measures much less.** A repo with no `standard.manifest.json` is
checked against a built-in skeleton of five checks, and the verdict says so. That number
is not your distance from the standard.

**A guard that could not run is not a pass.** If a tool is missing on the machine, the
guard is reported as `SKIP`, counted as neither drift nor adoption, and the verdict drops
its `OK`. Install what the line names ([prerequisites](prerequisites.md)) and run again. Do
not tolerate a skip in CI.

**Do not compare two repos by percentage.** Each repo is measured against its own
manifest: its version, its profile, its stack, its exceptions. The number is comparable
against itself over time. Across a fleet, read the drift count, the exception count and
the version together.

**One point is not always one file.** A point can be a missing file, a changed file, an
absent key or a failing guard. A missing `.standards-version` scores two.

**Conduct is outside the number.** These are confirmed by a person at review:

- the decisions that apply to this repo are recorded or openly deferred
  ([decision checklist](checklist.md));
- specs are buildable where it counts: money, security, data, external contracts;
- no known contradiction between spec and code is left standing;
- the CI gate actually fires - the script sees the workflow file, not a recent run;
- the files you wrote say something true about this product.

## What the guards do not catch

The guards catch accidents, not a determined author. They are files in the repository they
judge, so these get past them:

- **A forged answer.** A `human` row in `docs/adoption-provenance.md` with a plausible name and
  date passes, whether or not anyone was asked. Only the person named can say, so they should
  review that file.
- **An edited verifier.** A pull request can change `scripts/self-verify.mjs`, and CI then runs
  the changed copy. Review catches it. Changes to that script, the other guards and
  the workflows deserve the attention you give CI.
- **A deleted manifest entry.** The shipped guards are checked against a list inside the script,
  but a file or section entry removed from `standard.manifest.json` leaves no trace. With
  `@repositorystandards/core` installed at your pinned version it is drift, because there is a
  published copy to compare with. Without it the run prints a note that nothing was compared, and
  review is what is left.
- **A script that writes to a database.** The hooks read the command, not the file it runs, so
  `node scripts/fix-data.mjs` passes whatever it does inside. Credentials that cannot write to
  production stop it.

## When you choose not to carry something

Adoption adapts, it does not blind-copy. A repo may decide not to carry something the
standard requires. Record it in the manifest's `exceptions`:

```json
"exceptions": [
  { "kind": "file",    "match": ".github/workflows/spec-guard.yml", "reason": "this repo gates on GitLab CI; the same guards run in .gitlab-ci.yml" },
  { "kind": "section", "match": "AGENTS.md#Altitude",               "reason": "..." },
  { "kind": "content", "match": ".nvmrc",                           "reason": "this repo runs Node 22; the guards pass on it" },
  { "kind": "key",     "match": ".claude/settings.json#hooks.PreToolUse", "reason": "..." }
]
```

- `file` waives an entry, `section` a heading, `content` a copied file you changed on
  purpose, `key` one declared key. A `content` match may end in `/**` to cover a whole
  directory.
- **Every exception needs a reason, written as a sentence.** One without it is drift, and
  so is `TBD`.
- **A guard cannot be excepted.** Not its script's absence and not a change to it: a guard
  edited to exit zero still runs and passes. Its manifest entry cannot be deleted or
  softened either. The optional ones (`facts-check`, `schema-pair`, `sprint-guard`) are the
  exception: a repo that does not use one deletes the entry.
- **The gate has to be able to fail.** `--warn`, a dropped `--block` or `continue-on-error`
  in `spec-guard.yml` is drift. If your CI calls a guard through its own script, record
  `{ "kind": "key", "match": ".github/workflows/spec-guard.yml#blocking:<guard>" }`.
- **An exception never raises the percentage.** The entry stays in the total and does not
  count as adopted. The exception count is always printed.
- **A stale exception is reported.** If the entry is met anyway, the run warns.

## Staying current

`.standards-version` is a bookmark, not a lock. The target of every update is latest. What
a repo needs is to hear that a newer version exists, and that signal is the npm package
`@repositorystandards/core`
([ADR-068](../decision-records/ADR-068-the-npm-package-is-the-only-update-channel.md)):

```
$ npm install --save-dev --save-exact @repositorystandards/core@<your .standards-version>
$ npx repository-standards check      # a step in CI
```

Dependabot or Renovate opens the bump pull request like for any other devDependency.
`check` fails while `.standards-version` differs from the installed version, so that pull
request stays red until you say "update me to the latest" and the agent runs
`update-to-latest` on its branch.

Never merge a bare bump. The package installs no hook and edits nothing. It is how you
hear, not how you update.

Adopting never needs npm. Without the package you simply get no notification.

### Moving from the watch workflow

Until 1.0.38 the standard shipped `standards-update-watch.yml` and documented a Renovate
custom manager on `.standards-version`. Both are gone. To move:

1. If `.standards-version` is behind, run `update-to-latest` first. It deletes
   `.github/workflows/standards-update-watch.yml`. A repo already current deletes it by
   hand. Remove any Renovate `customManagers` entry for `.standards-version` by hand too.
2. Install the package at the exact version `.standards-version` records. It is published
   from 1.0.37 on, so a repo recorded below that updates first.
3. Add `npx repository-standards check` to CI, next to `node scripts/self-verify.mjs`.
4. Make sure Dependabot or Renovate updates npm devDependencies. If it groups updates, give
   this package a group of its own, or its red bump holds up the others.

## When it fails

A red `self-verify` is a failure, not a warning to defer.

- **No `.standards-version`** - the repo was never aligned. Run the [adoption](adoption.md).
- **Version mismatch after an update** - finish `update-to-latest`.
- **A guard fails** - fix the structure or the coupling before merging.
- **A guard says `SKIP`** - install what the line names and run again.
