# Agent work - what happens without being asked

You should never have to say "remember to write that down". The agent keeps the one source
of truth current as a side effect of the conversation you were already having.

## What it starts on its own

| You do this | It does this | Where it lands |
|---|---|---|
| describe a feature or behaviour | drafts the spec and asks its questions | `specs/<capability>/spec.md` |
| paste meeting notes or a mail thread | files them with date and source, flags contradictions | `docs/discovery/<topic>/` |
| make a technical choice out loud | writes the decision record while it is fresh | `docs/decision-records/adr/` |
| make a product or business call | writes the business decision record | `docs/decision-records/bdr/` |
| mention something out of scope | files it with its source and what done looks like | `docs/backlog.md` |
| float a "what if" | captures the idea, with no spec and no promise | `docs/ideas/` |
| say the work is done | makes spec, code and tests agree, removes the plan and tasks | the spec and the code |
| get ready to push | runs the local checks and reads its own diff first | fixes on your branch |

## How it asks

It drafts first and asks second. The questions come one at a time, each with a recommended
answer you can accept by saying yes.

It only asks what it could not work out from the code, the specs, the decision records and
your notes. "Decide that later" is an answer too, and it is recorded as one.

## What it will refuse

- **Planning or building on an open question.** It tells you what is open and who owns it.
- **Rewriting an accepted decision.** It writes a new record that supersedes the old one.
  The old text stays.
- **Writing to a remote database, force-pushing, or changing CI secrets.** A hook stops the
  command before it runs.
- **Writing down your decisions without asking you.** The roles, the product frame and a
  spec's requirements wait for your answer.

## What stays yours

What the product is for. A trade-off between two kinds of user. Anything with money, legal
or safety consequences. Whether an idea is worth building.

For these the agent drafts, recommends and stops. You see options, never a decision
presented as already made.

## When it is unsure

"I could not verify that" is a real answer here, and it is worth more than a confident
guess. When something is still unknown, the agent marks it as unknown in the file. It does
not fill the gap with something plausible.

Want the phrases that trigger each of these? See
[Anyone - find your situation](working-with-specs.md).
