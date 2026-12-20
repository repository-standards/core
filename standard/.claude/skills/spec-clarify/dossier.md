# Answering from a discovery dossier

<!-- PATCHED(repository-standards): ADR-024 - the dossier answers before the user does -->
Sibling file of `spec-clarify`. Load it when `docs/discovery/` holds a dossier for this topic,
before asking the user anything.

Answers may already be there: use entries **newer** than the dossier README's `Last reconciled:` stamp (plus entries still `new`/`open`) as an answer source, and record their provenance in `## Clarifications` ("per discovery/<topic>/<entry>"). Never re-ask what an entry marked `folded-into-spec` or `superseded-by:` already settled, and never treat a dossier-vs-spec difference as a question - a dossier is not normative; the spec has already won.

When this loop folds dossier material into the spec, mark those entries and update the stamp.
