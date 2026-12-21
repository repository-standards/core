The coupling guard. It flags a change in which a capability's code moved and its spec did
not.

> **Example.** `specs/capability-map.json` says `payment` owns `src/payment/**`. A pull
> request edits `src/payment/refund.ts` and touches nothing under `specs/payment/`.
> `node scripts/spec-guard.mjs --base origin/main --block` fails and names the capability.
> Update the spec in the same pull request and it passes.

## What it is for

Keeping specs true. A spec that is updated "later" is a spec that describes last month.
The guard reads the map, matches the changed files against each capability's globs, and
asks for the spec whenever the code moved.

- `--staged` checks what you are about to commit; `--base <ref>` checks a branch against
  its base.
- `--audit` reads the whole tree and checks the map itself, so a capability nobody mapped
  is not silently unguarded.
- `--block` makes a violation exit non-zero. Without it the guard only warns.

A map entry can be narrower than a glob: `{"glob": "...", "couples": "shape"}` fires only
when a JSON file's keys change, not its values, and a glob starting with `!` excludes paths.

## What it is not for

Proving the spec is right. Touching the spec file satisfies the guard; whether the new text
is true is still a reviewer's call.

## Decisions behind it

- It ships to everyone and blocks only on the scale profile -
  [ADR-011](../decision-records/ADR-011-one-standard-two-profiles.md).
- A capability whose code lives in another repository is declared `external`, not left out -
  [ADR-039](../decision-records/ADR-039-capabilities-whose-code-is-not-here.md).
