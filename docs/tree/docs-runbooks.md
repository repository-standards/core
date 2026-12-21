One runbook per service - how to diagnose it, start and stop it, what usually breaks, how to
roll it back - plus the postmortems written after an incident.

> **Example.** The export worker is backing up at night. You say *"walk the runbook and tell
> me which step we are on"*, and the agent follows the Diagnose section line by line. A
> step turns out to be wrong, so you fix the runbook right then, and the next person finds
> the corrected version.

## What it is for

Holding the knowledge that usually lives in one person's head: how to tell stuck from slow,
which restart is safe, what the rollback really is. The bar is that an agent can follow it
at 3 a.m. without asking anyone.

A postmortem is blameless and runs facts, then causes, then changes. Every action becomes a
backlog item in the same pull request, so the lesson lands where work is tracked.

## What is inside

Runbooks written from `_template.md` (Diagnose, Start / stop / restart, Common failures,
Rollback) and postmortems from `_postmortem-template.md`, which also records the actions you
rejected and what you are deliberately not changing.

## What it is not for

- Architecture. How the service is built belongs in `ARCHITECTURE.md`; a runbook says what
  to do.
- Blame. Names appear as roles, never as culprits.

## Decisions behind it

- Agents are first-class readers, which is what sets the "followable at 3 a.m." bar.
- Rejected actions are kept, so the next incident does not re-propose them.
