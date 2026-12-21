The repository's front door. It is the file GitHub shows first, written for a person
deciding whether to look further - not for the agent, which reads `AGENTS.md`.

> **Example.** Someone lands on your repo from a search. In thirty seconds the README tells
> them what the product is and who it is for, then hands them on: agents and contributors to
> `AGENTS.md`, everyone else to `docs/`. They never had to open a second file to find out
> whether this concerns them.

## What it is for

Answering "what is this, and is it for me?" fast, and pointing to where the real knowledge
lives. That keeps the front page small enough to stay true.

It ships as a skeleton with a map of the tree. You replace the heading and intro with your
own, written from your repo as it is. A generated README that merely sounds right is worse
than none: it reads as decided, so nobody corrects it.

## What it is not for

- Documentation. A README that grows into a manual is a manual nobody maintains.
- Conventions and rules. Those are in `AGENTS.md`.
- A feature list. The specs are the feature list, and they are the checked one.

## Decisions behind it

- Knowledge lives in one place and the front page links to it -
  [R3](../../standard/SPEC.md).
- `AGENTS.md` is the entry point for agents, so the README is free to speak to people -
  [R1](../../standard/SPEC.md).
