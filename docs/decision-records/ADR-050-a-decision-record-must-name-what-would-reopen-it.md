# ADR-050: A decision record must name what would reopen it

| | |
| --- | --- |
| **Status** | Accepted (2026-08-13) |
| **Date** | 2026-08-13 |
| **Author** | Łukasz Bodurka |
| **Tags** | decision-records, verification, guards |

## Context

`discovery-digest` checks new material against every record's `## Revisit when`. It is the only
thing in the standard that reads decisions back. On 2026-08-13 only 25 of this repository's 48
records had the section, and the nine newest were among those without it. The template and
`adr-write` asked for it, and nothing checked.

## Options considered

- **A. Say in the skill that some records cannot be checked.** Rejected: honest, but the search
  is worth having only if it is complete.
- **B. Require it for new records only.** Rejected: the records without it were the newest and
  the likeliest to be reopened.
- **C. Require it, fill in the old ones, and gate it.** Chosen.

## Decision

Every record that still stands carries a filled `## Revisit when`, `Proposed` records included.
`standard/scripts/decision-records-check.mjs` fails without one. A missing section, an empty one
and the template's own prompt all count as unfilled. Superseded and rejected records are exempt.

"Nothing reopens this" is a valid answer when it is true. An invented threshold is worse than an
empty section, because it fires, or fails to fire, on a number nobody meant.

The 23 missing sections were filled from what each record already said. Five records had the
answer under `## How we would know we were wrong`, and that heading was renamed.

## Consequences

- An adopter with an older log meets all its failures at once, during alignment.
- The guard reads shape, not judgment. It cannot tell a real signal from a sentence that will
  never fire.

## Confirmation

`tools/decision-records-check-test.mjs` covers the missing, empty, prompt-only, exempt and
"nothing reopens this" cases. The guard runs in CI over this repository's own log.

## Revisit when

- Sections turn into boilerplate that passes and can never fire. The answer then is a review
  duty, not a stricter pattern.
- Adopters with older logs switch the check off instead of filling the sections. Then the
  requirement belongs at the moment a record is written.

## Related

- [ADR-048](ADR-048-gate-artifacts-are-read-for-shape-not-presence.md) - the principle this
  applies.
- [ADR-033](ADR-033-the-spec-loop-reads-the-decision-log-before-it-writes.md) - the spec skills
  read the log before they write.
- [ADR-024](ADR-024-discovery-dossiers-beside-the-specs.md) - the dossiers this check serves.
