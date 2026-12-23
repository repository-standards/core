# ADR-049: A discovery entry is typed, and the stamp bounds asking rather than reading

| | |
| --- | --- |
| **Status** | Accepted (2026-08-13) |
| **Date** | 2026-08-13 |
| **Author** | Łukasz Bodurka |
| **Tags** | method, discovery, provenance, retrieval |

## Context

[ADR-024](ADR-024-discovery-dossiers-beside-the-specs.md) gave raw discovery a home and stopped
agents asking the same question twice. A review on 2026-08-13 found what a reader still could not
get back out. An entry did not say what kind of material it was, why the session happened, what
came of it, or which other subjects it touched. And the `Last reconciled:` stamp, meant to limit
what gets asked, was read as "nothing below this is worth opening". Explanations have no other
home than the dossier, so the stamp hid exactly those.

## Options considered

- **A. A generated index of dossiers.** Rejected: a script, a manifest entry and a CI step to
  reproduce what one typed field answers with `grep`.
- **B. YAML front-matter.** Rejected: artifact metadata here is a table at the top.
- **C. A separate folder for explanations.** Rejected: material whose provenance matters is a
  discovery entry. It was in the right place, and nobody was told to read it.
- **D. Type the entry header and split the stamp's two jobs.** Chosen.

## Decision

Option D.

- Each entry opens with a typed header table, with a closed vocabulary for its kind and a
  required purpose. An `## Explained here` section holds the understanding a session produced.
- **The stamp bounds asking, not reading.** This narrows ADR-024's rule 4. An agent that
  researches something searches all of `docs/discovery/`, older entries included.

The fields and the reading rule live in [`docs/method/discovery.md`](../method/discovery.md) and
the shipped `_entry-template.md`. The trigger for agents is in `standard/AGENTS.md`.

## Consequences

- Filing material costs one more question every time, for a benefit that comes only sometimes.
- Old dossiers stay valid. Entries are append-only, so they gain the header as new material
  arrives.

## Confirmation

`tree-check` holds the templates in the tree. Nothing checks that a purpose is real, or that an
agent searched before it researched. That is `discovery-digest`'s own done list and review.

## Revisit when

- There are enough dossiers that searching `Touches` no longer finds things. Then option A earns
  its cost.
- An entry reaches review with its purpose empty or repeating the title.
- Agents research again what a dossier already explains.

## Related

- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - the lifecycle this stage feeds.
- [ADR-048](ADR-048-gate-artifacts-are-read-for-shape-not-presence.md) - why the section above
  says what is not checked.
