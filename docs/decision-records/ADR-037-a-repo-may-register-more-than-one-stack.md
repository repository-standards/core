# ADR-037: A repo may register more than one technology stack

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-06 |
| **Author** | bodurkalukasz |

## Context

R20 named one file, `stack.manifest.json`, for a repo's technology stack, and `self-verify` read
only that file. A repo like `flutter/flutter` permanently runs two stacks: a Dart framework and
a native engine. It could register one. The second was ignored without a word, so the repo could
read `drift 0 - 100% adopted` with half its technology layer unchecked.

## Options considered

- **A `stacks` array in one manifest.** Rejected: each stack repo ships its own file, so a
  combined file has no owner and the adopter merges upstream changes by hand forever.
- **A `stacks/` directory.** Rejected: more structure than the case needs, and it orphans the
  name existing adopters carry.
- **Tell a two-stack repo to pick one.** Rejected: the number would keep reporting full adoption
  of a layer it does not measure.
- **A namespaced sibling file** (chosen).

## Decision

A repo carries **one stack manifest per stack it has adopted**, and `self-verify` reads them
all. `stack.manifest.json` stays the name for a repo with one stack. A repo whose stacks coexist
adds `stack.<technology>.manifest.json` for each. Drift stays one number across every layer.

Two stacks that declare the same path are reported, not reconciled. Picking a winner between two
upstream repos is not the engine's call.

R20 in [the spec](../../standard/SPEC.md) carries the rule. Matching, ordering and failure
behaviour are in [the verify-engine spec](../../specs/verify-engine/spec.md).

## Consequences

- A repo with two permanent stacks can be verified in full. Nothing changes for one stack.
- A path declared twice counts twice, which slightly inflates the denominator.
- Nothing checks that the filename matches the manifest's `technology` field. Both are printed.
- `stacks.json`, the registry of official stacks, is untouched.

## Confirmation

Validation case `GATE-12`, and four cases in `tools/self-verify-drift-test.mjs`: two stacks both
count, a shared path is reported, a file that only resembles the name is ignored, and an
unparseable manifest is drift.

## Revisit when

- A mismatch between filename and `technology` field confuses people in practice.
- The duplicate-path warning proves too noisy, or the standard wants to reconcile two stacks'
  claims automatically.

## Related

- [ADR-016](ADR-016-stacks-are-satellite-repos.md) - one repo per technology.
- [ADR-022](ADR-022-stacks-linked-not-version-locked.md) - a stack links to the ecosystem, not
  to a core version range.
- R20 (two layers, one drift number).
