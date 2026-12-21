The day-to-day rules that are too small to be decisions and too real to leave unwritten:
commit format, branch and history, the working language, how to write, where rules live.

> **Example.** At adoption the agent merges this block into your `AGENTS.md`. From then on,
> when it opens a pull request it already knows to branch off main and update by rebase,
> never by merging main in - nobody has to repeat it in review. When your team changes a rule,
> you change it in `AGENTS.md`, and that is the only place it has to change.

## What it is for

Settling the things that otherwise get re-argued in every pull request by whoever cares most
that day. A convention is a rule whose reversal costs a search-and-replace, not a rewrite.

The file is only the delivery: it ships separately so an update to the standard's
conventions does not collide with a file you have edited heavily. Once merged, `AGENTS.md`
is the living home.

## What it is not for

- **Anything contestable.** If someone could reasonably argue the opposite and it would
  matter, write a decision record.
- **A third copy.** Do not paste the rules into `CLAUDE.md` or `.cursor/rules`; point those
  at `AGENTS.md`.

## Decisions behind it

- Rules about working in the repo live in the repo. Memory, global agent configs and chat
  may point at them, never hold them -
  [ADR-012](../decision-records/ADR-012-in-repo-instructions-are-the-source-of-truth.md).
