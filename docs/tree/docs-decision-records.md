The decision log: one short file per choice that someone will want to argue about again,
saying what was picked, what was rejected, and why.

> **Example.** You tell the agent "we agreed on Postgres over Mongo yesterday, mainly for
> the reporting joins - write it up". It drafts the record with the options and their
> trade-offs and asks only what it cannot work out. A year later a new engineer proposes
> Mongo, reads the record in two minutes, and either drops it or brings the one thing that
> has changed.

## What it is for

Keeping the *why* next to the code, so a settled question stays settled until something
real reopens it. An accepted record is binding. It is never edited into a new opinion - a
new record supersedes it and the old text stays.

## What is inside

Two streams, each with a template and a numbered index: `adr/` for technical decisions,
`bdr/` for business and product ones.

Every record names what would reopen it (`Revisit when`), and an accepted one says how it
is kept (`Confirmation`). `scripts/decision-records-check.mjs` fails on a duplicate number,
a record missing from its index, or either section left empty.

## What it is not for

- **How it behaves** - that is the [capability spec](specs.md).
- **How it is built** - that is `ARCHITECTURE.md`.
- **A maybe.** Speculation goes to [`docs/ideas/`](docs-ideas.md) until it is approved.

## Decisions behind it

- Two streams, ADR and BDR, and no third one for technical design -
  [ADR-001](../decision-records/ADR-001-decision-record-policy.md).
- Nothing is a record until it is approved -
  [ADR-010](../decision-records/ADR-010-artifact-lifecycle-and-tracker.md).
- A record names what would reopen it
  ([ADR-050](../decision-records/ADR-050-a-decision-record-must-name-what-would-reopen-it.md))
  and how it is kept
  ([ADR-063](../decision-records/ADR-063-an-accepted-record-must-say-how-it-is-kept.md)).
