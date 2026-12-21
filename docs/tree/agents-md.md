The first file your coding agent reads, and the one place that says how this repo works.
Every other instruction file points here; none of them repeats it.

> **Example.** You say *"we never write raw SQL against staging - add it to the red flags"*.
> The agent adds one numbered line under `Red flags` in this file. From then on Claude Code,
> Cursor and Codex all stop at the same place, because all of them read the same list.

## What it is for

So an agent arrives knowing the repo instead of guessing it from whatever files happen to be
open: where things live, which commands to run, what must stop it and fetch a human.

It also carries the instruction the rest of the standard depends on: before acting on a
request, check whether a skill owns it.

## What is inside

The file ships as a skeleton you fill from your own repo: the project, a repo map, the
commands, the conventions, the numbered red flags, and the workflows.
The slots ship empty on purpose: a plausible default reads as decided.

## What it is not for

- A second copy of anything. Two files stating one convention means one of them is wrong.
- Product knowledge. What the system does is in `specs/`; why is in the decision records.
- Rules for one tool only. `CLAUDE.md` and the like are routers that point here.

## Decisions behind it

- One entry point at the repo root, and everything else routes to it -
  [R1](../../standard/SPEC.md).
- The lifecycle ships as skills the agent runs unprompted -
  [ADR-019](../decision-records/ADR-019-lifecycle-procedures-are-agent-portable.md).
