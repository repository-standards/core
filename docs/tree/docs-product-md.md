What this product is, who it is for, and where it is going - in plain language, readable in
five minutes by a new developer, a product owner or an agent.

> **Example.** Scope arguments keep coming back because nothing settles them. You say "we
> never wrote down what this app actually does". The agent interviews you, drafts the file,
> and marks what is still unknown instead of inventing it. The next "should we build this?"
> is answered against a page, not against whoever is most confident.

## What it is for

Giving specs, decisions and backlog items something to be judged against. A spec says what
the system does; this says what it is *for*. A feature request either serves what is
written here or changes it - and either way someone notices.

## What is inside

What it is, what people do today instead, the vision, the current state, the roles it
serves, key capabilities, non-goals and success metrics.

"What people do today instead" is the section to take seriously. Name the spreadsheet, the
competitor, or "nothing" - if nothing is being displaced, the problem may not have been
found yet.

## What it is not for

- **Behaviour in detail.** Capabilities are named here; how they behave is in `specs/`.
- **A second roster.** Roles are linked from [`roles.md`](docs-roles-md.md), not restated.
- **Marketing copy.** It is read by the people building the thing.

## Decisions behind it

- A draft no person has confirmed says so at the top -
  [ADR-057](../decision-records/ADR-057-a-drafted-artifact-says-so-at-the-top.md).
- The agent has to actually ask you, not guess -
  [ADR-054](../decision-records/ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md).
