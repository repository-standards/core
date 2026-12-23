# ADR-070: Core guards stay self-contained; established tools come through a stack

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | guards, dependencies, stacks |

## Context

Five shipped or planned checks have an established equivalent: `gitleaks`, `commitlint`,
`editorconfig-checker`, a Renovate preset for exact pins, and `markdownlint` MD043 for required
headings. Each tool is better at its one job. Each is also a dependency an adopter must install and
pin (R21), in a standard that promises to be stack-agnostic.

## Options considered

- **A - Delegate every one.** Rejected: the core no longer runs on Node alone.
- **B - Re-implement every one.** Rejected: a permanent chase of tools that move faster.
- **C - The core stays self-contained and a stack picks the tool (chosen).**

## Decision

C, for all five alike. A core guard needs nothing beyond the prerequisites R16 already names in
[`SPEC.md`](../../standard/SPEC.md). Where an established tool is the better check, a technology
layer adopts it as a stack guard whose `requires` names the tool. `gitleaks` ships as a CI workflow,
not as a `self-verify` guard.

A delegated tool that is absent is never a silent pass. `self-verify` reports the guard as not run
and counts it in neither drift nor adoption, as
[`specs/verify-engine/spec.md`](../../specs/verify-engine/spec.md) already requires.

## Consequences

- No new dependency enters the core tree. A better check arrives through a stack, where a pin is
  already the norm.
- Core checks stay narrower than the tools. If one proves wrong often enough to matter, supersede
  this record.

## Confirmation

Review: a pull request that adds a dependency to a core guard contradicts this record, and
`AGENTS.md` lists a new dependency without an ADR as a red flag. The drift test case "a guard whose
tool is not on this machine is NOT RUN" covers the reporting.

## Revisit when

- Node or `jq` stops being enough to express a core guard the standard needs.
- A tool becomes as common on agent machines as Node is.
- An adopter who runs a stack guard reports the `requires` contract as a burden.
