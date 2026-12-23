# ADR-019: Lifecycle procedures are agent-portable - Claude skills are the reference form

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-29 |
| **Author** | Łukasz Bodurka |
| **Tags** | agents, skills, portability, manifest |

## Context

The manifest required `.claude/skills` and `scripts/spec`, citing rules that never mention them. A
team on Cursor, Copilot or Windsurf could not reach drift 0 without committing another vendor's
layout. Dropping the requirement was no better: a repo without the procedures has the documents but
not the practice.

## Options considered

- **A - Make the skills optional.** A compliant repo could then carry no executable procedures at all.
- **B - Ship the procedures for every agent vendor.** Maintenance multiplies by vendor, each with its own format churn.
- **C - One reference implementation, with a mandatory port for everyone else.** Chosen.

## Decision

The lifecycle procedures are normative; the Claude format is not. `.claude/skills/` plus
`scripts/spec/` is the reference implementation, shipped in the tree. A repo on another agent ports
all of it to that agent's own mechanism before claiming compliance. The rule is R22 in
[`standard/SPEC.md`](../../standard/SPEC.md), and the two manifest entries now cite it. The
manifest's `altPaths` names the ported location.

Revised 2026-12-23 by [ADR-076](ADR-076-the-skills-rule-names-the-open-format.md): an agent that
reads the open skill format keeps the shipped directory unchanged, and owes no port.

## Consequences

- Teams that do not use Claude have a legal way to drift 0, and every manifest entry cites a rule
  that demands it.
- The cost: the port is real work, and the team that made it has to keep it current when the
  reference skills move.

## Confirmation

`self-verify` counts `.claude/skills/` and `scripts/spec/` as R22 entries, or a port at the
`altPaths` location, and reports drift when neither is there. Whether a port carries every procedure
and every gate is review only.

## Revisit when

A second agent format is stable and adopted enough that shipping it costs less than every adopter
porting on their own. Option B then returns for that one format.

## Related

- [ADR-009](ADR-009-skills-lifecycle-vs-transition.md) - lifecycle and transition skills
- [ADR-012](ADR-012-in-repo-instructions-are-the-source-of-truth.md) - in-repo instructions are the source of truth
- [ADR-015](ADR-015-spec-engine-extracted.md) - the engine the skills call
