Everything your coding agent loads before it does anything: the procedures it follows and
the guards that stop it. How to do a thing lives here - never what is true about your
product.

> **Example.** You say *"go ahead"* on a planned feature. A skill from `skills/` drives the
> build step by step. Halfway through the agent reaches for `git push --force`; a hook from
> `hooks/` refuses it before it runs, because `settings.json` wires that hook in.

## What it is for

Making the agent keep the source of truth up to date without being reminded. The skills end
in a file being written or checked - a spec, a decision, a backlog row - and the guards
refuse the few actions that cannot be undone.

## What is inside

## What it is not for

- Product knowledge. If you are explaining a decision, it is a decision record; if you are
  describing behaviour, it is a spec. Both belong in `docs/` and `specs/`, where a person
  can read them without an agent.
- One-off scripts. A skill is something you run again and again.
- Rules that exist only here. They would be invisible to anyone not using Claude Code.

If your agent is not Claude Code, treat this folder as the reference and port all of it. A
partial port is drift: a skill that paraphrases the loop quietly does something else.

## Decisions behind it

- The procedures ship executable and portable to any agent -
  [ADR-019](../decision-records/ADR-019-lifecycle-procedures-are-agent-portable.md).
- The guards depend on nothing but the shell and Node -
  [ADR-070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md).
