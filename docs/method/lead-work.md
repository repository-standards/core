# I am rolling this out - tech lead, architect, consultant

You bring a team or a client onto one source of truth, and you get something to point at:
a number per repository, a plan in small waves, and a record of every decision that explains
itself when you are not in the room.

## What you can say to the agent

```
> score this repo against repositorystandards.com - count the work, do not do it
```

The repository is measured as it is. You get a number and a list, and nothing is changed.

```
> assess this repo against the standard - what is here, what is missing, what is risky. Do not change anything yet
```

A fuller read of the repository with concrete recommendations. Still no edits.

```
> bring this repo onto the standard - read what is here first, and show me the plan before you change anything
```

The adoption starts with a short round of questions, then proposes the work in waves you can review one at a time.

```
> turn the assessment findings into backlog items, ordered by risk
```

Everything found and not yet fixed becomes a row in `docs/backlog.md`, so the gap is visible, not forgotten.

```
> we have no separate ops repo, so the runbooks gate lands differently here - record the deviation
```

The difference is written down as a decision in that repository, and it survives later updates.

```
> we don't have a roster
```

`roles-write` interviews for the real actors, or reconstructs candidates from the code, and fills in `docs/roles.md`.

```
> update me to the latest
```

`update-to-latest` applies only what changed since the repository last aligned, and keeps its recorded deviations.

## Start with a real repository

Not a clean scaffold. A new project convinces nobody, because the objection is always "fine
for a new project".

Pick a repository that is messy but that you know well, and score it without changing
anything. The number is about their code, not about a methodology, and that is why it
works in the room.

## Roll it out in waves

Never in one pass. A big-bang alignment is a pull request nobody can review.

1. **Assess only.** No changes. Everyone sees the number.
2. **The entry file and the guards.** `AGENTS.md`, the scripts, the workflows. Small, and
   from here the claim is measurable.
3. **The roles and the product doc.** Before any spec, so every spec can name who it
   serves.
4. **Specs for what is already changing.** Never all of them. The people doing the work
   write the ones with work in flight.
5. **The backlog takes the rest.** Each finding becomes a row with its source.

Each wave is its own pull request. More on this in the [adoption guide](adoption.md) and
[the repository assessment](repo-assessment.md).

## What a sceptical team will say

**"We already have documentation."** Ask when the wiki was last true. Not last edited -
last true. Here a check fails the build when the spec and the code part ways.

**"This is overhead."** A solo repository carries the core and nothing else. Sprints and
the rest arrive with team size, and a deviation is fine when it is recorded.

**"We have no time to write specs."** They already write them, in tickets that get closed
and forgotten. Here the agent writes the spec from what they say, and something checks it.

## Two mistakes to avoid

**Adopting where nobody is working.** The specs get written once and never touched. Adopt
where the work is.

**Being the only one who knows how it works.** If every question goes through you, you
added a bottleneck. The test is whether someone who was not in the room can open the
repository and act.

Across several repositories, do not fork the standard per client. Record the local
difference in that repository and keep taking updates.
