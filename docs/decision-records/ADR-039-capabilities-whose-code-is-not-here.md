# ADR-039: A capability may be bound to a repository this one does not own

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-06 |
| **Author** | bodurkalukasz |

## Context

R11 binds every capability to code globs in `specs/capability-map.json`, which assumes the code
is in this repo. Often it is not. `bazelbuild/bazel` keeps rule implementations in satellite
`rules_*` repositories, and plugins and vendor SDKs have the same shape.

An author could write a glob that matches nothing or leave the capability out of the map, and
`--audit` correctly reports both as defects. A map that is wrong about a normal situation stops
being maintained.

## Options considered

- **Leave it.** Rejected: it teaches people to ignore the audit.
- **A repo-level exemption list.** Rejected: it separates the declaration from the capability it
  describes, and it is a place things accumulate.
- **Cross-repo coupling.** Rejected for now: it needs network, credentials and someone else's
  checkout in a guard that is dependency-free and runs in five seconds. It cannot work for a
  vendor SDK.
- **An entry that names the repository, with a reason** (chosen).

## Decision

A map entry may be `{ "external": "<repo>", "reason": "<why no glob here reaches it>" }`. The
reason is required, because without it the entry is just a way out of the guard's reach. Nothing
is enforced for that part, the capability still has its spec here, and every audit run names the
binding. A capability may hold globs and an external entry together.

The coupling guard never reads another repository. If cross-repo coupling is ever built, it gets
its own record.

R11 in [the spec](../../standard/SPEC.md) carries the rule, and
[enforcement](../../standard/specs/enforcement.md) shows the entry form.

## Consequences

- A repo with satellite code can keep a complete map with no permanent red mark.
- A capability's code can go unguarded by declaration. The reason and the note on every run keep
  that visible.
- The guard does not check that the named repository exists or still holds the code.

## Confirmation

Validation case `GATE-11`, and six cases in `tools/spec-guard-test.mjs`. Among them: an entry
with no reason is refused, a spec is still required, and local globs still couple.

## Revisit when

External entries appear for code that is in this repo, or a repo's audit shows more external
bindings than globs.

## Related

- [ADR-002](ADR-002-specs-by-capability.md) - specs are organized by capability, so the spec
  stays here even when the code does not.
- [ADR-016](ADR-016-stacks-are-satellite-repos.md) - the standard's own satellite-repo split.
- R11 (capability map and same-PR coupling).
