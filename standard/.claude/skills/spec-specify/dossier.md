# Folding a discovery dossier into the spec

<!-- PATCHED(repository-standards): ADR-024 - discovery dossiers feed specify -->
Sibling file of `spec-specify`. Load it when the discovery intake found a dossier for this
topic, before drafting. Its last bullet runs after the spec is written.

- Read only what the stamp allows: entries **newer** than the dossier README's `Last reconciled:` stamp, plus any entry still marked `new`/`open`. Entries marked `folded-into-spec` or `superseded-by:` are history - never re-ask about them.
- **A dossier is never normative.** Where an entry differs from an existing spec or an accepted record, the spec/record has already won - do not surface it as a conflict; only genuinely new material enters the draft.
- What the dossier settles goes straight into the spec's sections. What it leaves open becomes a **typed open marker** naming what is missing and who brings it: `NEEDS CLARIFICATION` (a question), `NEEDS DECISION` (a missing ADR/BDR + topic + owner), `NEEDS INPUT` (e.g. a UX design + owner), `NEEDS ASSET` (e.g. credentials + owner). The clarify-marker limit in `SKILL.md` step 5.3 applies to CLARIFICATION questions only - DECISION/INPUT/ASSET markers are the honest gap list and are not capped.
- After writing the spec, close the loop in the dossier: mark the consumed entries `folded-into-spec`, and update the README stamp to `Last reconciled: <today> (specs/<capability> @ <commit>)`.
