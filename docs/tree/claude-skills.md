The ways of working, as procedures the agent follows. You never call one by name: you say
what you want, and the skill whose description matches it runs.

> **Example.** You type *"let's add CSV export for invoices"*. `spec-specify` fires, asks you
> what it cannot infer, and writes the spec. Later *"go ahead"* starts `spec-implement`, and
> *"is this ready?"* runs `pre-pr-review` before anything is pushed.

## What it is for

Keeping the one source of truth current without anyone remembering to. Every skill below
ends in a file being written or checked - a spec, a decision, a backlog row - so what was
said in chat lands where the next person (or agent) will find it.

## What is inside

## What it is not for

Knowledge about your product - that belongs in `docs/` and `specs/`, where people can read
it without an agent. And not one-off scripts: a skill is something you run again and again.

The skills ship with the standard and stay after adoption. If your agent is not Claude Code,
port them fully; a skill that paraphrases the loop quietly does something else.

## Decisions behind it

- The procedures ship executable, and a partial port is drift -
  [ADR-019](../decision-records/ADR-019-lifecycle-procedures-are-agent-portable.md).
- A skill's `description` is the only text a request is matched against, so it names the
  moment ("use when someone describes a feature"), never the output ("writes a spec").
