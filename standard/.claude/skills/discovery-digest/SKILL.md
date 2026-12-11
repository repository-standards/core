---
name: discovery-digest
description: Use when someone hands over raw material rather than a request - meeting notes, a mail thread, a transcript, "here's what they said on the call", a half-decision nobody wrote down. Files it into the topic's dossier with its provenance, flags where it contradicts what is already recorded, and says whether the topic is ready to be specced. Never writes specs itself.
---

The curator of `docs/discovery/` (standard ADR-024). This skill maintains dossiers; it
**never writes specs** - when a topic is ripe, it says so and hands off to
`/spec-specify`. The user's habit is one line: "had a meeting? drop the
extract" - everything else is this procedure.

## User Input

```text
$ARGUMENTS
```

The input is raw material (pasted notes, a transcript, a mail, a finding) plus
enough context to name the topic. If the topic is ambiguous - the material
could belong to more than one existing dossier - ask the user which; never
guess between dossiers.

**If more than one source landed in the same handover** (a Slack thread and a mail
pasted together, "here's what Dana said and here's what Marcus said back") - each
source is still its own entry, written and filed one at a time, in the order given.
Diff the second against the dossier **and** against the first before it moves on to
the third: two sources from the same day that disagree with each other are exactly
the kind of contradiction step 3 exists to catch, and they only surface if each
entry is diffed against everything already filed, including entries this same
handover just added.

**One source can contradict itself, and that is the commonest shape of all** - a
single mail thread or meeting where two people say opposite things, which is usually
*why* somebody handed it over. It is one source, so it is one entry, and diffing that
entry against everything filed earlier finds nothing: on a new dossier there is
nothing earlier, and the disagreement is inside the entry rather than between
entries. So diff the entry's own attributed points **against each other** before
step 3 looks outward, and raise a contradiction row naming the two *people* as the
sources (`kickoff-meeting - Dana` vs `kickoff-meeting - Marcus`). Do not resolve it,
and do not pick the one who sounds more certain, even where one of them is plainly
wrong against a spec: whose version holds is the humans' call, and the row is what
puts it in front of them.

## Procedure

1. **Resolve the dossier.** Slugify the topic (`booking-changes`, not a spec
   or ticket name - a dossier is per discovery topic, standard ADR-024). If
   `docs/discovery/<topic>/` does not exist, create it by **copying the shipped
   `docs/discovery/_template.md` to `docs/discovery/<topic>/README.md`** and filling
   its title and summary - that template's own first line says to copy it, and it carries the
   exact shapes the rest of the loop reads back: the `Last reconciled:` stamp the
   spec skills compare entry dates against, the entry table with its six columns
   (date, kind, source, touches, state, outcome), and the
   `## Contradictions to resolve` table. A hand-built README with the
   same sections in a different shape looks right and reads wrong - the stamp line is
   the one every `spec-*` skill greps for. Set the stamp to `never` and leave both
   tables empty.

   Where the template is not in the repo (an older adoption), write those four things
   by hand in the template's shape - summary, `Last reconciled: never`, the entry
   table, the contradictions table - and say that the template is missing.

2. **Write the entry - essence, not transcript.** Copy the shipped
   `docs/discovery/_entry-template.md` to
   `docs/discovery/<topic>/YYYY-MM-DD-<source>.md` (source names where it came
   from: `kickoff-meeting`, `mail-from-<who>`, `support-ticket-123`). Fill its
   header table - every field, because each one is a question somebody asks later
   and none of them can be recovered from the notes afterwards:
   - **Kind** from the fixed vocabulary (`meeting`, `call`, `mail`, `thread`,
     `ticket`, `document`, `note`) - not free text, so "was that agreed in a
     meeting or in a mail" stays answerable across the dossier;
   - **Date**, **Present** (roles, first names at most), and **Raw** as a link -
     the raw itself stays OUT of the repo (volume, noise, personal data);
   - **Purpose** - why the session happened, the question it was called to
     answer. Ask if the handover does not say and the answer is not obvious;
     it is the field nobody can reconstruct six months on, and one line is enough;
   - **Touches** - every subject the material bears on beyond this dossier's own
     topic. One session is rarely one topic, and this is the axis somebody
     searches when they remember a conversation happened but not where it was
     filed. Prefer existing dossier slugs and capability names over new words;
   - **Outcome** - never `none yet`. On arrival it names the backlog row that
     triages the entry (step 5); once the triage is decided, what the entry
     became. `scripts/discovery-outcome-check.mjs` fails an entry with no route
     (standard ADR-066).

   Then the body: the essence as attributable points - *who* said *what
   mattered* - decisions argued (and whether they were settled), constraints
   stated, numbers given, promises made. Keep the "it was said at THAT meeting"
   value; drop the small talk. Where the session's lasting value was an
   **explanation** (how something works, why a constraint exists) rather than a
   decision or a behaviour, put it under `## Explained here` - no record or spec
   will ever hold it, so it is here or it is lost.

   Where `_entry-template.md` is not in the repo (an adoption older than it),
   write the same header table by hand and say that it is missing - the fields
   are the shape other people read back, not this template's private business.

3. **Update the dossier README.**
   - Refresh the summary if the material moved the topic.
   - Add the entry to the entries table with state `new`, mirroring the header:
     date, kind, source, touches, outcome. The row is what makes the dossier
     scannable without opening every file in it.
   - **Diff against every earlier entry**: where the new material contradicts
     an earlier entry or an assumption ("kickoff assumes same-day refunds;
     this mail says T+3"), add a row under `## Contradictions to resolve`
     naming both sources. Do not resolve it yourself - contradictions are for
     the humans in the next round (or a clarify question when the spec drafts).
   - Never touch the `Last reconciled:` stamp - only the `spec-*` skills move
     it, when they fold the dossier into a spec.

4. **Check it against every `Revisit when` (grep, not judgment).** Every ADR/BDR that
   still stands carries a `## Revisit when` field naming the concrete signal that should
   reopen it - `scripts/decision-records-check.mjs` fails the build on one that does
   not, so this step reads a complete set rather than whichever records happened to
   fill it in. Nobody read them back before this step existed, so a decision could
   sit past its own trigger with only an agent's own unbroken context noticing (a
   fresh agent, or the same agent on a later date, would not). Superseded and
   rejected records carry no signal and are not checked - there is nothing left to
   reopen. In a repo whose log predates that guard, some records will still have no
   field: those cannot be tripped by this step at all, and are worth a line in the
   report rather than silence. Pull each record's
   `Revisit when` line across `docs/decision-records/` (or wherever this repo's
   records live) - in a log written in another language, also the heading its
   `_template.md` marks `<!-- standard: Revisit when -->` (standard ADR-065) - and
   check the new entry's text against it - a textual match ("10k
   customers", "self-hosting", a named competitor) is a hit; this is a grep, not a
   semantic read of every record. On a hit, add a row under a `## Revisit signals
   hit` section (create it if this dossier has never needed one) naming the record
   and the matching text, and carry it into the readiness report below - resolving
   it (write the superseding record, or decide the signal does not really apply) is
   a human call, exactly like a contradiction. **What this catches:** a condition
   whose wording shows up in the new material. **What it cannot catch:** a signal
   that is true in the world but never gets written down here, or one worded so
   differently from the record that no grep finds it - a tripwire, not a monitor.

5. **Route every entry, and record where it went.** If the material
   contains a *settled* decision (a fork was taken, on the record), offer to
   draft the ADR/BDR now - consent-gated, the user says yes or no. If it
   contains a clear work item, offer the backlog. Whatever this pass routes,
   write into that entry's **Outcome** field and the README row (`ADR-012`,
   `specs/invoicing`, `docs/ideas/refund-speed.md`, `INV-4`).
   The state column says an entry was consumed; the outcome is the only place
   that says by what, and "which meeting did this decision come out of" is
   asked far more often than it is answerable.

   **An entry this pass did not route gets a triage row in the backlog** - no
   entry is left at `none yet` (standard ADR-066). Material that feeds no
   decision, idea or story is litter, and agents reading a dossier cannot tell
   it from material still waiting for a decision. Create the row through
   `/add-to-backlog`, or **join** the open one this dossier already has - one
   row triages every entry of one pass and of one topic, so a bulk ingest (an
   old wiki, a quarter of meeting notes) does not flood the pool:

   | field | value |
   |---|---|
   | id | `DISC-<topic>` (the capability prefix instead, where one owns the topic) |
   | title | Triage discovery: `<topic>` |
   | owner | `product` when the call is about scope or value, else `architect` |
   | source | `discovery: docs/discovery/<topic>` |
   | DoD | each listed entry has a verdict and its `Outcome` names it: **keep** - catalogued into an idea, a backlog intent, a spec or a record; or **delete** - nothing in it is worth keeping, the entry and its README row go (git history keeps the text); or **ask** - a scope call only the owner can make, the row goes `blocked` with the question written in it |

   Write the row id into the entry's **Outcome** and the README row. When the
   row closes, replace the id with what each entry became - a closed row named
   as the only outcome fails the guard just as `none yet` does.

6. **Report readiness.** End with a one-paragraph status: how many entries are
   `new`/`open` vs consumed, the open contradictions, any `Revisit when` signal
   hit (step 4), and a verdict - "ripe
   for `/spec-specify`" (core questions answerable, actors and boundaries
   visible) or "still discovering" (name what is still missing). If a spec
   already exists for this topic, say instead: "spec exists - route this
   through `/spec-clarify` / `/spec-impact`" and name the entries newer than
   the stamp - **unless its `Status` is `retired`**, in which case say so and stop:
   new material about a retired capability is either about the vendor/replacement
   now doing the job (out of scope here) or a case for a genuinely new capability,
   not a reason to reopen this one.

## Hard rules

- A dossier is **never normative**: if material differs from an existing spec
  or accepted record, note it as history or a contradiction row - never as
  "the spec is wrong", and never edit a spec or record from this skill.
- One dossier per topic; entries are append-only (fix a typo, yes; rewrite
  history, no). The dossier README is the only file this skill rewrites.
- Personal data discipline: the extract carries roles and first names at most;
  full transcripts, recordings and attachments stay in their tools, linked.

## Done When

- [ ] The entry file exists, essence-only, raw linked, and every header field filled - `Kind` from the vocabulary, `Purpose` answered, `Touches` listing the subjects beyond this dossier, `Outcome` naming the open triage row or what the entry became, never `none yet`
- [ ] The dossier README lists it (`new`) with kind, touches and outcome mirrored, summary current, contradictions diffed
- [ ] The new material was checked against every decision record's `Revisit when`; any hit is on the record and in the readiness report
- [ ] Ripe decisions/work items offered onward (consent-gated), not silently taken, and whatever came of an entry written into its `Outcome`
- [ ] Every entry not routed this pass is on a triage row (`DISC-<topic>`, created or joined) whose DoD is keep-and-catalogue / delete / ask, and `scripts/discovery-outcome-check.mjs` passes
- [ ] Readiness verdict reported ("ripe for spec-specify" / "still discovering" / "route via clarify")


## Questions this phase must ask

Declared in `standard/.claude/elicitation/points.json`; the shape and the provenance states are in
`standard/.claude/elicitation/README.md`. Each block below is a real `AskUserQuestion` call, not a
reminder to consider asking - the rule existed as prose first and a full adoption ignored it.

### `[discover.materials]` What the material is and whose it is

Fires **before digesting handed-over material into a record**.

Call `AskUserQuestion` for point `[discover.materials]` - header **Materials**, `metadata.source` `discover.materials` - and the question:

> What existing material should this draw on, and where does it live?

Options, in order: **here it is** / **suggest it, I will check later** (`provisional`, plus a backlog row naming this point) / **leave a stub, do not guess** (`absent`)

Discovery already gives materials a home with their provenance; it just never asked whose they were.

Records to `docs/adoption-provenance.md`: the `discover.materials` row takes the state, who answered, the date, and `the discovery record` as where the answer landed.

### `[discover.decisions]` Settled versus still open

Fires **before writing any decision the digest surfaced into a record**.

Call `AskUserQuestion` for point `[discover.decisions]` - header **Decisions**, `metadata.source` `discover.decisions` - and the question:

> Which of the decisions surfaced here are already settled, and which are still open?

Options, in order: **I will mark them** / **suggest it, I will check later** (`provisional`, plus a backlog row naming this point) / **all open for now** (`absent`)

A settled decision and an assumed one are indistinguishable once written down.

Records to `docs/adoption-provenance.md`: the `discover.decisions` row takes the state, who answered, the date, and `the discovery record and any decision record it produces` as where the answer landed.
