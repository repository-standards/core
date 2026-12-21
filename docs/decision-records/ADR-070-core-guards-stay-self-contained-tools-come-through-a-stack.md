# ADR-070: Core guards stay self-contained; established tools come through a stack

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | guards, dependencies, stacks |

## Context

Five shipped or planned checks have an established equivalent: `gitleaks` for secrets,
`commitlint` for commit shape, `editorconfig-checker`, a Renovate preset for exact pins and
`markdownlint` MD043 for required headings. The tools are better at their one job. Each is
also a dependency an adopter must install, and R21 makes it a pin they must carry, in a
standard that promises to be stack-agnostic.

## Options considered

- **A. Delegate every one.** Better checks, and a core that no longer runs on Node alone.
- **B. Re-implement every one.** No dependency, and a permanent chase of tools that move faster.
- **C. Core stays self-contained; a stack picks the tool (chosen).**

## Decision

C, for all five alike. A core guard needs nothing beyond Node and `jq` (the prerequisites
already named). Where an established tool is the better check, a technology layer adopts it
as a stack guard with `requires` naming the tool. The secrets workflow already ships
`gitleaks` this way: as a CI workflow, not a `self-verify` guard.

The seam the question turned on: a delegated tool that is absent is **never a silent pass**.
A stack guard whose `requires` is missing is reported as `CHECK NOT RUN`, counted in neither
drift nor adoption, and the verdict drops its `OK -` prefix (the behaviour `self-verify`
already has). An adopter who wants the absence to count as drift removes nothing and adds
nothing: they keep the tool installed, which is what the stack asked for.

## Consequences

- No new dependency enters the core tree. A better check arrives through a stack, where a pin
  is already the norm.
- The core checks stay narrower than the tools. That is accepted; this record is what to
  supersede if a core check proves wrong often enough to matter.

## Confirmation

Review: a pull request adding a dependency to a core guard contradicts this record and is a red
flag in `AGENTS.md` ("adding a new dependency without an ADR"). The not-run reporting is
covered by the drift test case "a guard whose tool is not on this machine is NOT RUN".

## Revisit when

Node or `jq` stops being enough to express a core guard the standard needs, or a tool becomes as universally present on agent machines as Node is. The first adopter that runs a stack guard and reports the `requires` contract as a burden also reopens it.
