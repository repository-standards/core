How the system is put together: the pieces, the boundaries between them, and what talks to
what. Structure only - what the system *does* lives next door in `specs/`.

> **Example.** You split the export worker out of the API. You tell the agent "we split the
> export worker out of the API - update the architecture", and the container diagram and the
> component table change in the same pull request as the code. The next person who has to
> touch exports finds the worker on the map before opening a single source file.

## What it is for

Letting a newcomer, human or agent, locate a change before making it: which part owns this,
what it may depend on, which boundary must not be crossed quietly. Without it every reader infers a slightly different shape from the code.

## What is inside

An overview, then diagrams in the C4 order - context, containers, and components only where
a container is complex enough to need them. Then the component table, boundaries and
invariants, data, integrations, runtime and deploy, and links to the key decisions.

Diagrams are Mermaid, in this file, versioned with the code. The code level is skipped on
purpose: there, the code and the specs are the truth.

## What it is not for

- **Behaviour.** That is a spec.
- **Why.** "Postgres, not Mongo" is an ADR. This file says it is Postgres and links the
  record.
- **The architecture you intend.** Describe what exists; a plan is a plan.

## Decisions behind it

- There is no separate technical-design record: structure lives here, behaviour in specs -
  [ADR-001](../decision-records/ADR-001-decision-record-policy.md).
