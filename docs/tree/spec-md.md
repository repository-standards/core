The whole standard as numbered rules, on one page. Every rule says MUST, SHOULD or MAY, and
every other file in the tree exists because one of them asks for it.

> **Example.** A reviewer objects to `"react": "^19.0.0"` in a pull request. Instead of
> arguing taste, they point at R21: everything a repo consumes MUST be pinned exact. The
> discussion ends in one line, because the rule has an address anyone can open.

## What it is for

Making "we follow a standard" point at something specific. A claim is checked against a
rule, not a feeling, and the whole thing can be read in one sitting.

This is the text that wins. When a doc, a check and this page disagree, the other two are
the bug. `standard.manifest.json` is its machine-readable form: each entry names the rule it
enforces, and `self-verify` checks the entries.

## What is inside

Rules R1 onwards. MUST is required. SHOULD is the paved road, which you may leave with a
recorded reason. MAY is yours to choose.

## What it is not for

- Anything tied to one technology. Whether you use Vitest or pytest belongs to a stack.
- Explanation. Why a rule exists is a decision record; how to follow it is the method docs.
- Your own rules. The file is replaced on update; your conventions go in `AGENTS.md`.

## Decisions behind it

- The standard's own decisions are referenced, not copied into your repo -
  [ADR-004](../decision-records/ADR-004-standard-decisions-by-reference.md).
- Your copy tracks the state you last aligned to -
  [ADR-052](../decision-records/ADR-052-alignment-tracks-a-provenance-commit-not-a-version-string.md).
