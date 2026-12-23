# ADR-033: The spec loop reads the decision log before it writes, and an Accepted record outranks the request

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-06 |
| **Author** | bodurkalukasz |
| **Tags** | method, specs, decisions, lifecycle |

## Context

`/spec-specify` and `/spec-clarify` read the discovery dossier, which binds nothing, and never
read the decision records, which bind everything. A spec could contradict an Accepted record
and pass every guard.

Retirement had the same hole. `/spec-impact` and `/spec-update` stopped on a retired spec, but
`/spec-specify`, the entry point a PO uses, did not mention retirement and would edit the
retired spec in place.

## Options considered

- **Leave it to review.** Rejected: review happens after the spec is written.
- **A mechanical guard.** Rejected: it cannot see a spec that re-decides something it never
  cites, and looking as if it can gives false confidence.
- **Read every record in full.** Rejected: an agent told to read sixty records reads them badly.
- **Check only in `/spec-impact`.** Rejected: the PO path would depend on a developer skill
  running first.
- **Rely on `specs/constitution.md`.** Rejected: specify loads it after it has chosen which
  directory to write into.
- **A bounded read at both entry points** (chosen).

## Decision

Both skills read the decision-record index before they draft or ask, then open in full only the
records whose subject overlaps the request. An Accepted record outranks the dossier, the draft
and what the user says in the moment. A contradiction stops the run: change the request or
supersede the record. A retired capability also stops `/spec-specify`, which hands the call back
to the user.

The binding half is R6 in [the spec](../../standard/SPEC.md). The procedure, including matching
a capability by subject rather than slug, is in
[the spec-engine spec](../../specs/spec-engine/spec.md).

## Consequences

- A collision is found before a spec exists, for the price of one index read per run.
- The index read is only safe where `decision-records-check` runs. Elsewhere the agent lists the
  directory too.
- This is prose an agent can skip. If real runs skip it, the next step is a citation duty that
  something can check, not more prose.

## Confirmation

Validation cases `SPEC-17` and `SPEC-18`. Whether an agent actually stops was tested by paired
dry runs of one PO request, before and after the change. After it, reading the index was the
agent's first action and it cited the step that said so.

## Revisit when

A spec contradicts an Accepted record although both skills were followed, or the stop fires so
often on records that did not govern that authors wave it through.

## Related

- [ADR-024](ADR-024-discovery-dossiers-beside-the-specs.md) - the dossier is never normative.
- [ADR-032](ADR-032-re-entry-is-core-tracker-sync-is-an-extension.md) - another loop assumption
  that nothing in the loop performed.
- R5 (decisions are recorded), R6 (an accepted record binds), R8 (specs by capability).
