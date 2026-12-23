# A discovery entry always has a backlog row that triages it

| | |
| --- | --- |
| **Status** | graduated - [ADR-066](../decision-records/ADR-066-every-discovery-entry-has-a-route.md) |
| **Date** | 2026-12-11 |
| **Owner** | bodurkalukasz |

## The itch

`discovery-digest` lets an entry land with `Outcome: none yet`, "which is the normal state" until
something comes of it. Nothing then makes something come of it. The skill offers ripe work onward
and reports a readiness verdict in chat, but the verdict lives in the conversation and the entry
lives in the repo. A dossier slowly fills with entries nobody owns: no idea, no intent, no record
points at them, and none of them was ever judged worth keeping.

Measured in one adopting repository on 2026-12-11: a Notion clean-up produced an entry for three pages on a data
format (`technical-analysis/2026-02-05-...`), with two contradictions against an accepted ADR. The
digest was correct and complete, and it led nowhere. The owner's reaction is the itch in one line:
material that does not feed a decision, an idea or a story is litter, and agents reading litter
start mistaking it for intent.

Discovery is still worth keeping. An entry that turns into an idea or a story later is the
backward reference that explains why the thing was built; an entry that fed a decision is its
evidence. What is wrong is an entry with no path to either outcome and no one who will decide.

## Provisional shape

1. **Every new discovery entry creates or joins a triage row in the backlog**, unless the same
   pass already routed it (its `Outcome` names a record, spec, idea or intent). The row names the
   entry, the role that must act, and a definition of done with exactly three exits:
   - **catalogue it** - the entry feeds an idea (`docs/ideas/`), a backlog intent, a spec or a
     decision record, and its `Outcome` names that target;
   - **delete it** - nothing in it is worth keeping; the entry and its README row go, git history
     keeps the text;
   - **ask the user** - the call is a product or scope decision, so the row stays `blocked` on the
     owner with the question written down.
2. **`Outcome: none yet` is allowed only while such a row is open.** The entry's `Outcome` names
   the triage row id until the row closes, then the target (or the entry is gone).
3. **One row may triage several entries** of one pass (a meeting digest, a clean-up of an old
   wiki), so a bulk ingest does not flood the backlog.
4. **`self-verify` checks it**: an entry whose `Outcome` is `none yet`, or names a row that no
   longer exists in the backlog, is drift.
5. **The skill's checklist changes** from "`Outcome` at least `none yet`" to "`Outcome` names a
   target or the open triage row".

## Who it serves

The maintainer, who should never find a dossier entry and wonder whether anyone meant anything by
it; and agents, who read the dossier as context and currently cannot tell digested-and-dropped
material from material still waiting for a decision.

## Unknowns

- Whether old entries get a one-time backfill row per dossier, or only new entries follow the rule.
- Whether `self-verify` can read the backlog id from `Outcome` reliably across repos that mirror
  the backlog elsewhere (Jira), or the check stays in the skill only.
- How this interacts with the `discover.decisions` elicitation point: a `provisional` answer
  already asks for "a backlog row naming this point". The triage row could be that row, so one
  entry never produces two.
