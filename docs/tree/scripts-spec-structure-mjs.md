The spec layout guard. It checks that every capability spec is shaped like one and serves
someone who actually exists.

> **Example.** A new spec says `**Serves:** the user`. There is no "the user" in the roster
> in `docs/roles.md`, so `node scripts/spec-structure.mjs --block` fails and says so. Name a
> real role from the roster and it passes.

## What it is for

A spec is only a source of truth if people can find it and build from it. This guard holds
the shape:

- Specs are named by capability - `specs/<capability>/spec.md` - never by ticket number.
- `**Serves:**` names a role from the roster. A roster the guard cannot read is reported,
  not treated as one that allows everything.
- A spec claiming `ready-to-develop` or `live`, in any letter case, must pass the clarify
  gate.
- A spec declaring the buildable tier carries the sections that make it buildable. A tier
  that is neither `buildable` nor `behavioral` fails.
- A change does not rename or delete a capability's `spec.md` and keep the rest of its
  directory.
- A spec carries 1-3 job stories, each with a GIVEN/WHEN/THEN scenario that names its
  acceptance criterion.
- A section heading appears once.

With no flag it reads the whole tree; `--staged` and `--base <ref>` read only what changed.
Without `--block` it only warns.

## What it is not for

Judging whether the spec is correct, or whether code followed it - the second is
`spec-guard.mjs`. Leftover `plan.md` and `tasks.md` files only draw a warning.

## Decisions behind it

- Roles and job stories in every spec -
  [ADR-064](../decision-records/ADR-064-roles-modes-and-job-stories-replace-personas.md).
- Specs by capability, not by ticket -
  [ADR-002](../decision-records/ADR-002-specs-by-capability.md).
- Buildable, not descriptive -
  [ADR-003](../decision-records/ADR-003-specs-buildable-not-descriptive.md).
