# Dev work - if you build it

You pick up a spec, not a mystery. The behaviour, the contracts and the decisions behind
them are in the repository, and a check tells you when the code and the spec stop agreeing.

## What you can say to the agent

```
> what breaks if we change the refund window?
```

`spec-impact` lists every other spec, decision record and piece of code the change ripples to, before you touch anything.

```
> we're changing how cancellations work, spec it first
```

`spec-update` edits every affected spec to say how it will work afterwards, before the code moves.

```
> how would we do this?
```

`spec-plan` writes the implementation plan, `plan.md`. It refuses a spec that still has open questions.

```
> break the plan into tasks
```

`spec-tasks` turns the plan into an ordered `tasks.md`, grouped by requirement so each slice can be built and tested on its own.

```
> go ahead
```

`spec-implement` works through the tasks in order, one phase at a time, tests before the code they cover.

```
> we went with Postgres over Mongo
```

`adr-write` drafts the decision record in `docs/decision-records/adr/` from what you said and what the code shows, then asks only what is missing.

```
> I think that's done
```

`spec-reconcile` makes the spec, the code and the tests agree, and deletes the plan and tasks the work no longer needs.

```
> can I push?
```

`pre-pr-review` runs the local checks, reads the diff as if someone else wrote it, and fixes what it finds first.

## When planning says no

A refusal from `spec-plan` is your to-do list. It names each open question and who owns it:
a business decision, a missing design, a credential nobody has yet. Chase those, not the
plan. Planning around an open question means somebody guesses, and the guess quietly becomes
the behaviour.

## When the code and the spec disagree

It is not always the code that is wrong.

- The code does something the spec never mentions. If it is intended, the spec gains it.
  If not, it becomes a backlog item.
- The spec describes behaviour nobody built. Build it, or say so in writing.
- Building showed the spec was wrong. Fix the spec. It is the current truth, not a plan
  you are held to.

What you cannot do is know they disagree and merge anyway. `spec-guard` refuses a pull
request that changes a capability's code without touching its spec.

One surprise: the guard compares commits, not your working tree. An uncommitted spec fix
still shows as a failure. Commit it and run again.

## Decisions

Write the record while you are making the choice. It is the cheapest moment, and the
options you turned down are still fresh.

Not sure it needs one? Ask what reversing it would cost. A rewrite is a decision and gets a
record. A search-and-replace is a convention and belongs in `AGENTS.md`.

Accepted records are never edited into a different decision. Tell the agent the old one no
longer holds and it writes a new record that supersedes it. The old text stays as it was.
