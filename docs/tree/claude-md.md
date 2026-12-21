The file Claude Code loads first. It is a signpost, not a rulebook: it pulls in `AGENTS.md`
and tells the agent to check the skills before it acts.

> **Example.** You open the repo in Claude Code and type *"add CSV export for invoices"*.
> Because this file imports `AGENTS.md` and says "check whether a skill owns this", the agent
> starts with `spec-specify` instead of writing code straight away. In Cursor or Codex the
> same rules arrive anyway, because they were never stored here.

## What it is for

Getting one instruction in before the agent forms a plan: is there a procedure for this?
Everything else can be read when it becomes relevant. That question cannot - once the agent
has started its own way, it is too late.

The reminder comes back at the end of the work, where steps are skipped most easily:
reconcile the spec, file what you noticed, review your own diff.

## What is inside

Three things: the `@AGENTS.md` import, a note that `.standards-version` is a bookmark of the
last alignment and not a version you are held at, and the skills rule.

## What it is not for

Any rule of its own. Conventions, commands and red flags live in `AGENTS.md`. A rule written
only here applies to Claude Code and nothing else.

If your agent is not Claude Code, the same content goes into whatever it loads first.

## Decisions behind it

- `AGENTS.md` is the single entry point; this file only routes to it -
  [R1](../../standard/SPEC.md).
- The skills must be reachable from any agent -
  [ADR-019](../decision-records/ADR-019-lifecycle-procedures-are-agent-portable.md).
