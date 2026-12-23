# ADR-015: The spec engine is extracted - five prompts of ours, not a vendored area

| | |
| --- | --- |
| **Status** | Accepted (2026-07-22) - supersedes ADR-013 |
| **Date** | 2026-07-22 |
| **Author** | Łukasz Bodurka |
| **Tags** | spec-kit, engine, skills, simplification, licensing |

## Context

[ADR-013](ADR-013-spec-kit-is-an-engine-by-reference.md) vendored Spec Kit v0.13.2 as a pinned area with
patches re-applied at each sync. A 2026-07-22 review measured it: 42 files and about 8,600
lines committed twice, 36% of the repo's markdown. A 326-line script was invoked by nothing.
Two skill families, `spec-*` and `speckit-*`, competed for the same verbs. Upstream has had one
breaking change and one near-abandonment scare, so carrying our own copy is still right. Its
shape was wrong.

## Options considered

- **A - Keep the vendored area.** Works, but ships all of that weight.
- **B - Extract only the part we use.** Five prompts become our own skills; the rest goes.
- **C - No copy; clients run upstream's CLI at a pin.** Brings back what ADR-013 rejected:
  unpatched layouts, no clarify gate, and Python needed at adoption.

## Decision

**Option B.**

- `spec-specify`, `spec-clarify`, `spec-plan`, `spec-tasks` and `spec-implement` ship as the
  standard's own skills, in one family with `spec-impact`, `spec-update` and `spec-reconcile`.
- Their scripts and templates live in `scripts/spec/`, with the upstream LICENSE. That file and
  a provenance line in each skill cover the MIT terms.
- The vendored area, `.specify/`, the `speckit-*` skills and the renderer are deleted.
- There is no mechanical sync. Upstream improvements to the five prompts are cherry-picked by
  hand when worth it.

## Consequences

- The shipped engine drops from about 4,240 lines in 21 files to about 1,950 in 12.
- We can no longer diff against upstream byte for byte, so porting an improvement is a manual
  read. Adopters who want upstream's checklist or tasks-to-issues bridge add it themselves.

## Confirmation

`tools/tree-check.mjs` fails on a `.specify/` or `speckit-*` path in the tree, and
`tools/provenance-check.mjs` fails on an engine file with no provenance line. That the loop runs
end to end through these skills is review only.

## Revisit when

- Another breaking change or abandonment scare upstream is severe enough to change the case for
  cherry-picking by hand.
- Adopters repeatedly want back what was deleted.

## Related

- Supersedes [ADR-013](ADR-013-spec-kit-is-an-engine-by-reference.md).
- [ADR-002](ADR-002-specs-by-capability.md),
  [ADR-009](ADR-009-skills-lifecycle-vs-transition.md),
  [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - paths, what ships, and the clarify
  gate.
