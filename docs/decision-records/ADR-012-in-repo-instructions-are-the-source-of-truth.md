# ADR-012: In-repo instructions are the source of truth - never personal memory or config

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-22 |
| **Author** | Łukasz Bodurka |
| **Tags** | consistency, agents, conventions, onboarding |

## Context

Rules about working in a repo collect where someone learned them: a personal `~/.claude`
config, an agent's memory, a head. Each contributor, and each contributor's agent, then works
under different rules, and nobody can see the difference.

## Options considered

- **A - Tolerate personal stores and document the important bits sometimes.** The default
  everywhere. Rules diverge and cannot be reviewed.
- **B - The repo is the only source.** Personal configs may point at a rule, never hold it.
- **C - A central rulebook for the whole organization.** Fixes the divergence between people,
  but drifts like a wiki, and the repo is no longer self-contained.

## Decision

**Option B**, in two halves:

1. **Location.** Every kind of rule has a named home in the repo. One that exists only outside
   it counts as missing, and finding one is a defect. This is R3 in
   [`SPEC.md`](../../standard/SPEC.md); the homes are listed in
   [`conventions.md`](../../standard/docs/conventions.md).
2. **Elicitation.** Adoption asks for the unwritten rules and lands them in the repo. The steps
   are in the [`align-to-standards`](../../skills/align-to-standards/onboard.md) skill.

## Consequences

- Any person or agent starting fresh works under the same rules, and a rule change is reviewed
  like code.
- Personal configs have to be split into pointer and content, and adoption asks more questions.

## Confirmation

Review only: "it's in my memory" is rejected as a location for a rule. The conventions and the
align skill carry the text.

## Revisit when

Agent platforms ship portable, repo-scoped memory that is itself versioned in the repo. That is
then an in-repo instruction and the distinction disappears.

## Related

- [ADR-004](ADR-004-standard-decisions-by-reference.md) - decisions by reference.
- [`docs/roles.md`](../roles.md) - the coding agent's pains.
