# Product work - if you decide what it should do

You say what the product should do, in your own words, and it stays written down in one
place that the code is checked against. No second board to update, and nothing you have to
approve without being able to read it.

## What you can say to the agent

Describe behaviour, not screens. "A guest can move their dates without calling support"
leaves room for a better answer than "add a button".

```
> we need guests to be able to change their booking dates themselves
```

`spec-specify` writes `specs/<capability>/spec.md` and goes straight into the questions only you can answer.

```
> answer the open questions before we plan it
```

`spec-clarify` asks one question at a time, each with a recommended answer, and writes every answer into the spec.

```
> notes from today's pricing meeting: <paste>
```

`discovery-digest` files them under `docs/discovery/<topic>/` with their date and source, and flags anything that contradicts an earlier note.

```
> we decided to drop the free tier
```

`bdr-write` drafts a business decision record in `docs/decision-records/bdr/`, so the reason outlives the meeting.

```
> what if we let hosts pre-approve repeat guests?
```

`idea-write` captures it in `docs/ideas/` - no spec and no backlog item until you say it is worth building.

```
> btw the export is broken - not now, but do not lose it
```

`add-to-backlog` files one row in `docs/backlog.md` with its source and what done looks like, and you carry on.

```
> show me the backlog
```

`show-backlog` builds the repository's dashboard and gives you the page and the headline numbers.

```
> when does billing ship?
```

`timeline-update` reads the sprints and updates `docs/sprints/TIMELINE.md`, labelling every number as measured or estimated.

## Answering its questions

The agent asks about one kind of thing: decisions only you can make. Whether a guest pays
the difference when they move to a pricier week. Whether there is a cut-off before check-in.
It will not ask you to pick a library.

You have four good answers:

- **A decision.** "They pay the difference, and we show it before they confirm."
- **A deferral.** "That is Maja's call - hold it." It is recorded with an owner.
- **"I do not know yet."** It stays in the spec as a visible open question.
- **A question back.** "Explain that in plain language, with an example." You always get one.

If a question sounds technical, say so. It goes to the technical side and the reason is
recorded.

## Seeing where things stand

The spec is the status report. Ask:

```
> what is blocking booking-changes from being built?
```

You get the open items and who owns each. Nothing is planned or built while a question is
still open, so "ready" means the same thing every time.

For what is owed, what is in progress and when it lands, see
[backlog, sprints, timeline](tracking-work.md).

## Two habits worth forming

**Tell it when the business changes, not just the product.** "The provider settles refunds
at T+3, not same day" changes specs as surely as a new feature does.

**Say it when two users want opposite things.** Hosts want instant confirmation, guests want
a cooling-off period. The agent will not pick for you. Once you decide, the record says who
it favours, what it costs the other side and what would make you revisit it.

If the repository has never said what the product is or who it is for, start there: "we
never wrote down what this app actually does" fills in `docs/PRODUCT.md`, and "we don't
have a roster" fills in `docs/roles.md`.
