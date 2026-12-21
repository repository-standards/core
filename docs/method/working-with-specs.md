# Anyone - find your situation, say the line

Whatever your role, you never have to know where something goes. Say what happened and the
agent puts it in the one place everyone else will look.

## What you can say to the agent

```
> users should be able to reset their password
```

`spec-specify` writes or updates that capability's spec at `specs/<capability>/spec.md`, then asks what it could not work out.

```
> here's what they said on the call: <paste>
```

`discovery-digest` files the notes under `docs/discovery/<topic>/` with their date and source, and flags anything that contradicts what is already recorded.

```
> btw the export is broken - park it
```

`add-to-backlog` adds one row to `docs/backlog.md` with its source and what done looks like, without interrupting what you were doing.

```
> I wonder whether we need multi-currency
```

`idea-write` keeps it in `docs/ideas/` and moves it along as it firms up, or records why it was dropped.

```
> we're dropping the queue
```

`adr-write` drafts a decision record in `docs/decision-records/adr/`. A product or pricing call gets one in `docs/decision-records/bdr/` through `bdr-write`.

```
> where do things stand?
```

`show-backlog` builds the repository's dashboard and hands you the page and the headline numbers.

```
> are we on track?
```

`timeline-update` reads every sprint and updates `docs/sprints/TIMELINE.md`. It gives no date when the evidence supports none.

```
> let's start a sprint
```

`sprint-open` creates the sprint under `docs/sprints/` with its goal and end date, and moves the chosen items out of the backlog. "Close the sprint" hands back whatever did not finish.

## What goes where

A spec holds behaviour: what the product does now, or will do after this change.
Everything else has its own home.

| You are holding | It goes to |
|---|---|
| meeting notes, mail threads, transcripts | `docs/discovery/<topic>/`, with date and source |
| the reason for a choice you made | a decision record, linked from the spec |
| "what if we..." | `docs/ideas/` |
| "we should fix that, but not here" | `docs/backlog.md` |
| how the spec used to read | git history - the spec describes the present |

You do not have to sort this yourself. The table is here so you know where to look later.

## New spec, or a change to an old one?

One capability, one folder, always. There is never a `booking-changes-v2`. New behaviour
for something that already has a spec goes into that spec.

Not sure which capability owns it? Ask:

```
> does gifting a booking to a friend belong in an existing spec or a new one?
```

## Good to know

**A spec can stay open for weeks.** That is fine while people are still finding answers.
Every gap is written into the spec with the person who owes the answer, and nothing gets
built while one is open. "What is blocking booking-changes?" tells you what it is waiting
for.

**You can ask for plain language.** Any spec, any decision, any term: "explain ADR-014 to
me like I have never seen this repo". Nobody should approve what they cannot read.

**Nothing important lives in the chat.** A decision made in conversation and not written
down is gone by next week. Say it to the agent and it lands in the repository.

More on notes and meetings in [turning meetings into specs](discovery.md). More on the
backlog and sprints in [backlog, sprints, timeline](tracking-work.md).
