# Discovery - from a meeting to a spec, with provenance

Meeting notes, mail threads and half-decisions go into the repository the day they happen.
The agent files them with their date and source, and nobody has to explain the same call
twice.

Each topic gets a **dossier**: a folder under `docs/discovery/<topic>/`. The dossier is the
topic's inbox. The spec is what the product does. Where the two differ, the spec has already
won.

## Hand it over

Paste what you have. The agent recognises raw material for what it is.

```
> notes from today's booking-changes meeting: <paste>
```

`discovery-digest` files it as one dated entry and keeps the dossier's summary current:

```
docs/discovery/booking-changes/
  README.md                          <- summary on top, entry index, stamp
  2026-07-30-kickoff-meeting.md      <- header + essence + link to the recording
```

A mail two days later is the same move:

```
> mail from the payment provider about partial refunds: <paste>
```

If the mail contradicts what the meeting assumed, the digest says so under
`## Contradictions to resolve` in the dossier README. It never writes the spec itself.

## What an entry holds

Every entry opens with the same header table, from `docs/discovery/_entry-template.md`:

| Field | What goes in it |
|---|---|
| **Kind** | One of `meeting`, `call`, `mail`, `thread`, `ticket`, `document`, `note` |
| **Date** | When it happened |
| **Present** | Who was there - roles, first names at most |
| **Purpose** | The question it was called to answer |
| **Touches** | Other subjects it bears on, beyond this dossier |
| **Raw** | A link to the recording, thread or mail |
| **Outcome** | The backlog row that triages it, later what it became |

Then the essence, not the transcript: who said what mattered, and whether it was settled.
Recordings stay in the meeting tool, linked.

When the value of a session was an explanation - how settlement really works, why a
constraint exists - it goes under `## Explained here`. A decision leaves for a record,
behaviour leaves for a spec, work leaves for the backlog. Understanding stays here.

## Draft the spec early

You do not wait for discovery to end.

```
> guests change their booking dates themselves
```

`spec-specify` reads the dossier first and drafts `specs/booking-changes/spec.md`. What the
notes already settle goes straight in. What is still missing becomes an open marker that
names what is missing and who brings it:

```
**Status:** in-refinement

2. Repricing: [NEEDS DECISION: old price or reprice; owner: business]
[NEEDS INPUT: UX flow for the date-change screen; owner: design]
[NEEDS ASSET: provider sandbox credentials to verify refund shapes; owner: ops]
```

The markers are the gap list. The spec cannot reach `ready-to-develop` while one is open,
so nobody has to remember what is owed.

```
> answer the open questions before we plan it
```

`spec-clarify` walks the list to zero. As inputs land:

- a business call becomes a BDR, and the entry that argued both ways is marked superseded;
- a delivered design or asset closes its marker, and the entry is marked `folded-into-spec`.

## When the topic comes back

The dossier README carries a stamp:

```
Last reconciled: 2026-08-04 (specs/booking-changes @ <commit>)
```

Three months later a new meeting reopens pricing. You drop in the notes. The agent asks
only about the **new** entry, newer than the stamp. Nothing already decided is argued again.
If the decision really changes, it goes through the normal loop and ends in a superseding
record.

The stamp limits what the agent asks about, never what it reads. Before researching how
something works, it searches all of `docs/discovery/` - old entries and `Touches` included -
and cites the two-hour call from last spring instead of re-deriving it.

## The rules, short

1. **One dossier per topic**, not per spec. Specs and dossiers link to each other.
2. **Provenance first.** Entries are `YYYY-MM-DD-source.md` and open with the header table.
   Transcripts stay out of the repository.
3. **Never normative.** Specs and records win. An input you consciously rejected is written
   once, as a rejected alternative in a record.
4. **The stamp bounds asking, not reading.** Whichever skill folds the material in moves it:
   `spec-specify`, `spec-clarify` or `spec-update`.
5. **Every entry has a route.** `Outcome` names an open backlog row (`DISC-<topic>`) or what
   the entry became: an idea, a backlog item, a spec or a record. The row ends one of three
   ways - keep it, delete it, or ask the owner. `scripts/discovery-outcome-check.mjs` fails
   `none yet`. If the backlog is mirrored to a tracker, write the backlog row id, not the
   tracker key: the check looks ids up in the repository.
6. **Idea, dossier, spec.** An idea in `docs/ideas/` is a one-file maybe. A dossier is a
   topic with material. A spec is what the product does.
7. **Adoption fills the first dossiers.** Old wikis, tickets and RFCs land here with their
   source, and are read as claims about the code. Where they disagree, the code wins and
   the difference is reported.

The decisions behind this:
[ADR-024](../decision-records/ADR-024-discovery-dossiers-beside-the-specs.md),
[ADR-049](../decision-records/ADR-049-discovery-entries-are-typed-and-the-stamp-bounds-asking.md),
[ADR-066](../decision-records/ADR-066-every-discovery-entry-has-a-route.md). What happens
after the spec is ready: [how to use this project](ways-of-working.md).
