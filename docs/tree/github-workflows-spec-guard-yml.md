The workflow that runs the standard's checks on every pull request and every push to
`main`. This is where "we follow the standard" gets proven on each change.

> **Example.** You push the very first commit straight to `main`. There is no pull request
> and no earlier commit to compare against. The workflow still runs: `self-verify` and the
> full-tree coupling audit read the whole repository, so even that first push is checked.

## What it is for

A check nobody can forget to run. In order, it runs:

- `self-verify` - is everything the standard requires still here?
- the spec structure guard - is every spec shaped like one?
- the coupling guard - did code change without its spec? It advises on the core profile and
  blocks on scale.
- the backlog archive guard - was a closed backlog row archived, not deleted?
- the full-tree coupling audit, on every run.
- the agent guards self-test, when the repo carries hooks.

It needs no secrets and only read access, so it runs the same on a pull request from a fork.

## What it is not for

Your build and tests. Give them their own workflow, so a compliance failure and a test
failure are easy to tell apart.

## Decisions behind it

- One workflow, two profiles: it reads `profile` from `standard.manifest.json` -
  [ADR-011](../decision-records/ADR-011-one-standard-two-profiles.md).
- A closed backlog row moves to the archive instead of vanishing -
  [ADR-051](../decision-records/ADR-051-closing-a-backlog-row-is-a-relocation-not-a-deletion.md).
- What `self-verify` proves is specified in [Verify engine](../../specs/verify-engine/spec.md).
