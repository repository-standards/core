# ADR-076: The skills rule names the open format, not one client's directory

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-23 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Decided by** | the maintainer, once accepted |
| **Tags** | skills, portability, spec |

## Context

R22 calls `.claude/skills/` the reference implementation and tells a repository whose agent is
not Claude to port the procedures "strictly and completely". It predates the open skill format. An
agent that reads the format needs only the same directory, unchanged, under its own path
(`.agents/skills`). The rule tells such an adopter it owes a translation.

## Options considered

- **Leave R22 as it is.** Safe if the external format changes, but adopters keep doing work they do
  not owe.
- **Name the format in R22 (chosen).** Only an agent that does not read the format owes a port.
- **Ship both paths.** Two copies of every skill in every adopter, and a drift check between them.

## Decision

R22 will say that the procedures ship in the open Agent Skills format, at `.claude/skills/`. A
repository whose agent reads that format may keep the directory at the path its agent reads,
byte for byte; that is not a port and nothing more is owed. A repository whose agent does not
read the format ports the procedures to its agent's own mechanism, strictly and completely, and
a partial port stays drift. This revises [ADR-019](ADR-019-lifecycle-procedures-are-agent-portable.md)
in wording only: what a port owes does not change, who owes one does.

## Consequences

- A complete port made under the old wording still passes.
- The rule leans on an external format that is about a year old. If its shape changes, the shipped
  skills and this rule change with it.
- `self-verify` does not change. It already accepts `.agents/skills` and checks every shipped
  procedure by name.

## Confirmation

`standard/scripts/self-verify.mjs` reads the skills entry and its `altPaths` in
`standard/standard.manifest.json`; the drift test covers a directory at the alternate path that
carries none of the shipped procedures. Nothing checks that an agent really reads the format -
that stays the adopter's claim.

## Revisit when

The format's stewardship changes hands or its directory layout changes incompatibly, or an agent
with real adopter share stops reading it.

## Related

[ADR-019](ADR-019-lifecycle-procedures-are-agent-portable.md), R22 in
[`standard/SPEC.md`](../../standard/SPEC.md).
