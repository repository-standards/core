# Working language - one repo, and the language each part of it speaks

Language is a setting you choose, not a rule you are stuck with. An agent reads and writes
any language equally well: it will take a Polish story and produce an English spec, or
explain an English decision record in German, with examples, when you ask.

So the language a document is stored in and the language a person reads it in are no longer
the same thing. The rule itself lives in
[`standard/docs/conventions.md`](../../standard/docs/conventions.md). This page helps you
choose.

## English is the default

Four things do not care what your team prefers:

- **Your identifiers are already English.** Function names, types, columns, HTTP paths,
  error codes.
- **Your ecosystem is English.** Library docs, CI errors, the answers you search for at
  midnight.
- **A repository outlives its team.** An auditor, a contractor, the developer you hire in
  three years.
- **This standard is written in English**, and so are the specs, records and guards it
  ships.

## When your own language wins

- **The people who must read it do not work in English.** The owner who signs off a
  business decision, the domain expert who has to correct a spec. A rule stated exactly in
  Polish is worth more than the same rule stated roughly in English.
- **The domain has no clean English.** Regulatory terms, tax categories, local processes.
  Translating them invents a vocabulary nobody uses.
- **The team is stable and local.** If six people will read this for the next five years,
  write for them.

The test: write in the language in which you will be **exact and complete**.

## Mixing is fine if you declare it

Two languages are not the problem. Two languages with no rule about which goes where are.
Draw the line by type of artifact:

| Part of the repo | Language |
|---|---|
| Code, identifiers, file and folder names | English |
| Commit messages, PR titles and bodies | English |
| CI output, guard messages, scripts | English |
| Specs, decision records, product docs, backlog | Your choice, **one language per type** |
| User-facing copy | The audience's language |

Two rules keep it readable:

1. **One language per artifact type.** Never per document, never per paragraph. All ADRs in
   one language or all in the other.
2. **Write the choice down in `AGENTS.md`.** The agent reads that file first, and so does
   the next person.

## What is never translated

A few strings are read by a script. A script looks for the exact text it was written to
find. These stay exactly as written, in a spec in any language:

| Stays as written | What reads it |
|---|---|
| `[NEEDS CLARIFICATION: ...]`, `[NEEDS DECISION: ...]`, `[NEEDS INPUT: ...]`, `[NEEDS ASSET: ...]` | the clarify gate |
| `## Clarifications`, `## Open questions` | the clarify gate |
| `**Status:**`, `**Serves:**`, `**Spec tier:**` | the spec-structure guard |
| intent ids (`PAY-2`), `blocked:<id>` | the sprint guard |

The text inside is yours.
`[NEEDS DECISION: model cenowy dla kont zespolowych; owner: biznes]` is exactly right: the
marker is syntax, the question is Polish.

The gate checks this for you. A bracketed token that looks like a marker but is not one of
the four forms - a translated name, an invented type - fails by name.

**One exception: decision records.** A decision log is often written whole in the owner's
language, and its check requires two sections, `## Revisit when` and `## Confirmation`.
Keep your own heading and declare it once, in that folder's `_template.md`:

```
## Kiedy zrewidować <!-- standard: Revisit when -->
```

The check then reads your heading in every record that template covers, and in no other
stream. A section may have several declared headings. A translation you did not
declare still counts as a missing section
([ADR-065](../decision-records/ADR-065-a-decision-log-in-another-language-declares-its-required-headings.md)).

## What everyone gets

- The product owner writes the story in their own language and gets an English spec back.
- The developer reads the English spec, where the contracts are.
- The owner asks for a decision record in plain Polish and gets it, without the file
  changing.
- The auditor gets the repository in the language it is stored in, and can ask for the rest.
