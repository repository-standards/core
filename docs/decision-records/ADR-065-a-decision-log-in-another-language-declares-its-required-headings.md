# ADR-065: A decision log in another language declares its required headings

| | |
| --- | --- |
| **Status** | Accepted (2026-11-13) |
| **Date** | 2026-11-13 |
| **Author** | Łukasz Bodurka |
| **Tags** | decision-records, guards, working-language |

## Context

`decision-records-check.mjs` finds two sections by their English headings, `## Revisit when`
(ADR-050) and `## Confirmation` (ADR-063). A repo may write its records in its own language. One
adopter with 38 Polish records got 48 findings, and 29 of them were sections present under Polish
headings. The 19 real gaps drown in that noise.

Guarded syntax is otherwise never translated, because a translated marker makes a check pass in
silence. Here a translated heading fails loudly, so that reason does not apply.

## Options considered

- **A - Rename the headings to English in every record.** Rejected: it edits every Accepted record,
  mixes two languages in one document, and the next record fails again.
- **B - A manifest key or an `exceptions` entry.** Rejected: the section is present, not waived, and
  a key is a second place to keep in step with the template.
- **C - The stream's own template declares the heading (chosen).** The next record is written from
  that file.

## Decision

A stream's template (`_template.md`, or `_template-<stream>.md` in a flat log) marks its local
heading once: `## Kiedy zrewidować <!-- standard: Revisit when -->`. The check then reads every
record in that stream under the declared heading as well as the English one, with the same rules
for shape. The template's own text under that heading counts as an unfilled prompt.

- Only these two sections, and only decision records. Spec headings and markers stay as written.
- An undeclared translation still fails, and the message says how to declare it.
- A section may have several declared headings. A declaration covers its own stream only.

Adopters read this in [Working language](../method/working-language.md).

## Consequences

- A log in another language meets both rules with no edits to accepted records.
- Editing the template can drop the declaration. Every record then fails, which is the safe
  direction.
- A repo may declare a heading that asks a neighbouring question. The check reads shape, never
  meaning (ADR-048).

## Confirmation

`tools/decision-records-check-test.mjs` covers declared and undeclared headings, a declared section
left empty or on its prompt, a declaration that does not reach the other stream, and a flat log.

## Revisit when

Another class of guarded syntax is asked to be localized the same way, or adopters routinely declare
headings that answer a different question than the section asks.

## Related

- [ADR-050](ADR-050-a-decision-record-must-name-what-would-reopen-it.md) and
  [ADR-063](ADR-063-an-accepted-record-must-say-how-it-is-kept.md) - the two sections.
- [ADR-048](ADR-048-gate-artifacts-are-read-for-shape-not-presence.md) - read for shape.
