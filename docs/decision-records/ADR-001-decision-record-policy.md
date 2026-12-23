# ADR-001: Decision records use MADR; ADR = broad technical, BDR = business

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-07 |
| **Author** | Łukasz Bodurka |
| **Tags** | meta, governance, decision-records |

## Context

The standard told other repos to record decisions but never said what counts as one, in
what format, or how technical and business decisions split. Every author and agent answered
differently. Is choosing a CSS framework an ADR, a BDR, or a third kind (TDR)? One log or
several?

## Options considered

- **A. One umbrella log, type in frontmatter** (MADR's "Any Decision Record"). Simplest, but
  it flattens decisions that have different stakeholders and lifecycles.
- **B. MADR format, two streams: ADR (technical, read broadly) and BDR (business), with
  sub-scope in `Tags`.** Keeps the acronym engineers and tools already read.
- **C. Read the "A" as "Any" and mint sub-type acronyms** (ATDR, AADR). Breaks the common
  meaning of "ADR" and adds jargon to a repo whose purpose is standardization.

## Decision

**Option B.** Every record uses MADR.

- An ADR is any significant technical decision, not only enterprise architecture. A BDR is a
  business or product decision and stays out of the technical log.
- There is no TDR stream: the ADR/TDR line is arbitrary, and living technical design already
  sits in the capability specs and `ARCHITECTURE.md`.
- There are no sub-type acronyms. `Tags` does that job.
- Another kind of decision, such as marketing, gets its own stream when one actually arises,
  in the same format. It is not pre-built.

When to write a record is rule R5 in [`SPEC.md`](../../standard/SPEC.md). Telling an ADR from
a BDR is in the [taxonomy](../method/taxonomy.md).

### Consequences

- Standard tooling and readers work without translation, and new sub-scopes need no new
  folders.
- "ADR" says "Architecture" while we use it for all technical decisions. The taxonomy has to
  say so.

## Confirmation

`scripts/decision-records-check.mjs` checks each stream's numbering and index, and that a
record answers `Confirmation` and `Revisit when`. Whether a decision went to the right stream
is review only.

## Revisit when

- A stream that is neither technical nor business is needed often enough to have a home.
- The ADR / MADR convention or its tooling shifts materially.
- Querying across two streams, or governing them twice, costs more than the split saves.

## Related

- [What the decision log is for](../tree/docs-decision-records.md)
- [ADR template](../../standard/docs/decision-records/adr/_template.md)
