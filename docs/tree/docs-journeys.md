One file per key end-to-end flow, pinned to one role: where that role enters the product,
what they do at each stage, where it hurts, and where they leave.

> **Example.** Hosts drop out at identity verification. You tell the agent "put it on the
> host journey and file what it costs us". The pain lands on that stage with a backlog item
> attached. When a capability later ships for that stage, its spec is added to the same row
> in the same pull request - so the map keeps describing the product you have.

## What it is for

Journey maps usually get made once in a workshop and are never true again. Here every stage
names the `specs/<capability>` entries that serve it, so a shipped or retired capability
has a place on the map it must move.

Each pain points at a backlog item or is marked "accepted" - no problem sits there unowned.

## What is inside

One file per flow from the template here: a `Role`, an optional `Mode`, and a table of
stages - what the role is doing or fears, the capabilities serving it, and the pains.

## What it is not for

- **Every screen.** Only the few flows the product exists for; five rows beat twenty.
- **A role that is not in [`roles.md`](docs-roles-md.md).**
- **Two roles in one map.** A shared flow gets one journey per role.

## Decisions behind it

- Journeys for key flows, each pinned to one role, pointing at specs -
  [ADR-064](../decision-records/ADR-064-roles-modes-and-job-stories-replace-personas.md).
- They ship in the `scale` profile -
  [ADR-040](../decision-records/ADR-040-the-scale-profile-binds-on-reach-not-headcount.md).
