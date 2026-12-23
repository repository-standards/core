# ADR-059: Landing the guard is a mechanism too, not only an instruction

| | |
| --- | --- |
| **Status** | Accepted (2026-09-03) |
| **Date** | 2026-09-03 |
| **Author** | Łukasz Bodurka |
| **Tags** | elicitation, guards, adoption, bootstrap, validation |

## Context

ADR-054's hook binds when a session starts, so it cannot cover the adoption that installs it
unless it lands first. One instruction near the top of `steps.md` said to land it first. On
2026-09-03 a field adoption committed `docs/adoption-intake.md` before the guard, and
`self-verify` stayed green. A person reading the diff caught it.

## Options considered

- **Restate the instruction more loudly.** Kept as one layer. Rejected as the only one.
- **Gate the bootstrap files with the guard itself.** Rejected as circular: the hook does not
  exist yet.
- **Limit the order check to the current branch with a base ref.** Rejected: `self-verify` runs
  this guard without one, and ancestry between two commits does not depend on the branch.
- **Exempt updates by date.** Rejected: dates prove nothing about order.
- **Three layers, each at a different moment.** Chosen.

## Decision

1. **Step -1 in `SKILL.md`** points to
   [`land-guard.md`](../../skills/align-to-standards/land-guard.md) before the intake and before
   any route is chosen.
2. **A shell check opens the first write of each phase** in `steps.md`, `greenfield.md` and
   `onboard.md`. It reads the tree, and a nonzero exit means stop and land the guard. `stack.md`
   and `layer2.md` have none, because both need an earlier aligned run.
3. **`scripts/elicitation-provenance.mjs` checks commit order.** The commit that added
   `points.json` must be an ancestor of the ones that added the intake, the assessment and
   `.standards-version`. R28 in [`standard/SPEC.md`](../../standard/SPEC.md) is the rule.

The order check is skipped when `.standards-version` existed before the guard's commit. That is
an older adopter catching up, and its history is legitimate.

## Consequences

- A repository that committed a gate artifact before the guard fails a required check.
- The bootstrap files themselves stay ungated.
- The same short check is repeated in three files.
- `points.json` stands for all four bootstrap files, because they land in one step.

## Confirmation

`tools/elicitation-provenance-test.mjs` covers both commit orders. Step -1 and the phase check
are text the agent reads: review only.

## Revisit when

- The phase check gets skipped too. Then it moves to a place the agent cannot pass without
  running it, not into a fourth restatement.
- The exemption for older adopters turns out too wide.
- A repository lands the four files in more than one commit, and `points.json` no longer stands
  for all of them.

## Related

- [ADR-054](ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md) - the mechanism
  this extends, and the gap it named.
- [ADR-042](ADR-042-intake-is-a-required-artifact-not-a-performed-step.md) - a step must leave a
  record that can be checked.
- [ADR-020](ADR-020-intake-first-adoption.md) - intake runs before any route is chosen.
