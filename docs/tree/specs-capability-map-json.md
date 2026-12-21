The map from each capability to the code that implements it. It is what lets a check say
"this code changed and its spec did not".

> **Example.** The map has `"payments": ["packages/payments/**"]`. Someone opens a pull
> request that changes a file under that folder and leaves `specs/payments/` untouched.
> `spec-guard` matches the path, sees the spec did not move, and fails the pull request.

## What it is for

Stopping specs from rotting quietly. Behaviour changes, ships, and the document describing
it stays as it was. This file makes every pull request ask.

Each key is a capability folder under `specs/`; each value is the globs its code lives
behind. `*` stays inside one path segment, `**` spans any number. Two refinements:

- a glob starting with `!` excludes paths, so a sibling capability can own part of a folder;
- `{ "glob": "...", "couples": "shape" }` fires only when a config file's key structure
  changes, not when a value is edited.

`spec-guard --audit` runs on every pull request and reports what the per-diff check cannot
see, such as a glob that matches nothing.

## What it is not for

Globs that match everything: `src/**` for one capability makes every pull request demand
that spec, and people stop reading the failure.

Start from `specs/capability-map.example.json` and replace its capabilities with yours.

## Decisions behind it

- The map ships to every repo; how hard the gate bites depends on the profile -
  [ADR-011](../decision-records/ADR-011-one-standard-two-profiles.md).
- Globs, not a build-tool integration: paths are the one thing every repository has.
