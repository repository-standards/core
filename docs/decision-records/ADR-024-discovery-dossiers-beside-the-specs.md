# ADR-024: Discovery dossiers live beside the specs - and are never normative

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-07-30 |
| **Author** | Łukasz Bodurka |
| **Tags** | method, specs, discovery, taxonomy, lifecycle |

## Context

A feature usually starts as weeks of meetings, mails and half-decisions, and the source of each
piece matters. The taxonomy had no home for that material, so it stayed in chat and drives. It also
caused repeat questions: an agent that read old notes after the spec was settled would ask the user
to explain the same call again.

## Options considered

- **A - Inside the spec directory.** Discovery starts before the capability is known, one topic feeds many specs, and `specs/` is a guarded normative surface.
- **B - Stretch `docs/ideas/`.** An idea is a one-file maybe with no materials.
- **C - Transcripts in the repo.** Volume, noise and personal data.
- **D - One dossier folder per topic, upstream of the specs.** Chosen.

## Decision

1. **Home.** `docs/discovery/<topic>/`, named for the topic and not for a spec. Dossier and spec link
   to each other.
2. **Provenance.** Each entry carries its date and source, the essence, and a link to the raw
   material. Transcripts stay out of the repo.
3. **Never normative.** Where a dossier and a spec differ, the spec is the resolution and the agent
   does not ask again.
4. **A stamp.** The dossier README records `Last reconciled:`, and agents ask only about newer
   entries. Narrowed 2026-08-13 by
   [ADR-049](ADR-049-discovery-entries-are-typed-and-the-stamp-bounds-asking.md): the stamp bounds
   asking, not reading.
5. **Typed blockers.** A spec drafted during discovery marks what is missing as CLARIFICATION,
   DECISION, INPUT or ASSET and names who brings it. Any open marker blocks the clarify gate.
6. **Two roles.** `discovery-digest` curates the dossier and never writes specs. The `spec-*` skills
   read it and never curate it.
7. **No new SPEC rule.** The taxonomy names the home, and the manifest entry is optional.

The working guide is [`docs/method/discovery.md`](../method/discovery.md).

## Consequences

- A user explains a call once, and the explanation has an address.
- A team can draft a spec on day one and see what is missing and who owes it.
- The cost: one more lifecycle skill, and dossier hygiene that only review holds.

## Confirmation

`scripts/spec/check-spec-clarified.sh` fails a spec with any open marker. `tree-check` holds the
optional `docs/discovery` shell and resolves the method doc's reference. Whether stamps are updated,
entries marked and contradictions surfaced is review, through the `discovery-digest` checklist.

## Revisit when

Practice turns the dossier into something every repo must have. Then a SPEC rule gets written.

## Related

- R5 and R12 in [`standard/SPEC.md`](../../standard/SPEC.md) - the taxonomy and the clarify gate
- [ADR-010](ADR-010-artifact-lifecycle-and-tracker.md) - ideas and the artifact lifecycle
- [ADR-023](ADR-023-method-docs-live-beside-the-tree.md) - why the guide is adopted by reference
