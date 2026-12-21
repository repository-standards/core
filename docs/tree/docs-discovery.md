Where raw material lands: meeting notes, calls, mails and threads, boiled down to their
essence and stamped with where they came from. One folder per topic.

> **Example.** You paste the notes from today's meeting about date changes. The agent files
> an entry under that topic with who was present, why the meeting happened and what it
> touches, flags anything that contradicts an earlier entry, and says whether the topic is
> ripe for a spec.

## What it is for

Keeping the reasoning behind a spec reachable, in the same repo as the code, instead of in
a meeting tool whose links rot.

Every entry's `Outcome` must point somewhere a
person will act on: an open backlog row that triages it, or what it became - an idea, a
spec, a decision record. `scripts/discovery-outcome-check.mjs` fails an entry that points
nowhere.

## What is inside

Per topic, a `README.md` dossier - a summary, a `Last reconciled` stamp and an index of
entries - plus one dated file per entry with a typed header (`Kind`, `Date`, `Present`,
`Purpose`, `Touches`, `Outcome`). Both start from the templates here.

## What it is not for

- **Transcripts and recordings.** They stay in the meeting tool; the entry links them.
- **Decisions, behaviour, work.** Those leave for a record, a spec, a backlog row.
- **Truth.** A dossier is never normative. Where it disagrees with a spec, the spec has
  already won.

## Decisions behind it

- Raw material gets a home beside the specs -
  [ADR-024](../decision-records/ADR-024-discovery-dossiers-beside-the-specs.md).
- Entry headers are typed -
  [ADR-049](../decision-records/ADR-049-discovery-entries-are-typed-and-the-stamp-bounds-asking.md).
- Every entry has a route -
  [ADR-066](../decision-records/ADR-066-every-discovery-entry-has-a-route.md).
