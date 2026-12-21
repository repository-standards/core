The roster of who uses the product and what each role is allowed to do. Every capability
spec has to name a role from this table.

> **Example.** A spec says it serves "the user". `scripts/spec-structure.mjs` reads the
> roster table here, finds no such role, and fails the check. You ask the agent *"which role
> is this for, and what job does it do for them?"*, the spec gets a real `**Serves:**` line,
> and the trade-offs inside it finally have someone to be decided for.

## What it is for

"The user" wants everything, so a spec written for "the user" settles nothing. A named role
with permissions gives every spec, backlog item and journey a concrete answer to "for whom".

The table is data as much as prose: role names go in backticks, because that is what the
check parses. Below it, one block per role covers permissions, what they distrust, their
jobs, and any modes - situations that change how the product behaves for that role.
One role is marked primary and wins ties.

## What it is not for

- Biography. No name, age or photo - a role is an actor with permissions.
- Segments. "Enterprise" is a pricing tier unless it has permissions and jobs of its own.
- The worked example. The shipped file keeps its demo roles outside the roster table; delete
  them once yours are filled in.

## Decisions behind it

- Roles, modes and job stories replace personas, and the gate stays -
  [ADR-064](../decision-records/ADR-064-roles-modes-and-job-stories-replace-personas.md).
