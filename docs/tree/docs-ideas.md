A home for an idea that may never ship. You can think it through end to end without
creating a single decision, spec or backlog row.

> **Example.** Mid-conversation you say "idea: let hosts pre-approve repeat guests so the
> second booking skips review". The agent writes `docs/ideas/pre-approved-repeat-guests.md`
> at status `idea` and stops. Later you drop it because hosts do not want the liability, and
> the file stays with that one line on top - so the next person to have the same idea
> learns in a minute why the answer was no.

## What it is for

Ideas answer "should this exist at all?". Decisions answer "which option do we pick?".
Without this folder an idea dies in a chat thread, or gets filed as a record nobody
decided.

The status drives everything: `idea`, `exploring`, then `approved`, `parked` or `dropped`.
An approved idea graduates: it becomes a backlog intent, a spec and any records, and the
file flips to `graduated` with links to them.

## What is inside

One file per idea, named by a slug, from the template here: the itch, for whom, a
provisional shape, open questions, and where it graduated to.

## What it is not for

- **Anything already decided.** That is a record or a spec.
- **A choice between options.** If the question assumes the thing should exist, you are
  past this folder.
- **Work.** An idea has no definition of done, because nobody agreed it should be done.

## Decisions behind it

- Nothing is a record until it is approved -
  [ADR-010](../decision-records/ADR-010-artifact-lifecycle-and-tracker.md).
- An idea names the role it would serve; one that serves no role is parked -
  [ADR-064](../decision-records/ADR-064-roles-modes-and-job-stories-replace-personas.md).
