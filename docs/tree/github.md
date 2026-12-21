The CI workflows that run the standard's checks on every pull request, and the pull request
template that goes with them.

> **Example.** A pull request changes payment code and forgets the spec. `spec-guard.yml`
> runs on it, the coupling check fails, and the reviewer sees a red check before reading a
> line. On the same pull request `gitleaks.yml` scans for committed secrets.

## What it is for

Making the rules hold when nobody is watching. A check that runs only on a laptop is a habit;
a check in CI is a gate. These workflows run `self-verify` and the guards on pull requests
and on pushes to `main`, so drift between specs, decisions and code is refused at the door.

They arrive live, not as commented-out examples. Finish the adoption checklist first, or the
first unrelated pull request goes red.

Every action is pinned to a full commit SHA, so the pipeline guarding the repo cannot change
without a diff.

## What is inside

## What it is not for

- Your product's build and test pipeline. That is yours and lives beside these files.
- Publishing by surprise. `dashboard.yml` runs only when started by hand.

## Decisions behind it

- The workflows ship live: files without enforcement look like compliance from the outside
  and are not.
- Exact pins everywhere, with no exception for trusted publishers.
