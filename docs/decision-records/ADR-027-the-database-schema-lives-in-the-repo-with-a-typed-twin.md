# ADR-027: The database schema lives in the repo, with a typed twin

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-01 |
| **Author** | Łukasz Bodurka |
| **Tags** | data, schema, disaster-recovery, types |

## Context

The standard gave every kind of knowledge a home except the database schema. A repo that holds only
migrations has no readable current shape: reviewing a table means opening a client, and recovering a
lost database means replaying the chain and hoping it still applies. Meanwhile each query and
handler restates the row shape, so code and table drift apart one column at a time.

## Options considered

- **Migrations are the schema.** Needed, but nobody reads a table's shape out of twelve deltas, and a chain that breaks halfway has nothing under it.
- **Generate the DDL from the ORM model.** Ties the schema to one library's lifetime, and check constraints, triggers and grants do not round-trip.
- **Commit a `pg_dump --schema-only` from CI.** Records what happened, not what was intended. Useful as a check against the authored DDL.
- **Authored DDL plus a typed definition, kept 1:1.** Chosen.

## Decision

A repo that owns a database carries its schema twice, on purpose. `database/schema/` holds executable
DDL that rebuilds the database from a checkout. A typed definition in the stack's idiom is what every
read and write goes through. The two are one declared pair, and they change in the same PR. Either
may be generated from the other. R24 in [`standard/SPEC.md`](../../standard/SPEC.md) carries the full
rule.

## Consequences

- Recovery starts from a checkout, a reviewer reads the current shape in one file, and the code has
  one idea of a row.
- The cost: two artifacts to keep in step. A generator that silently drops constraints is worse than
  none, because the DDL looks derived while it rots.
- Where the typed side lives and how it is generated belongs to the stack repos.

## Confirmation

`scripts/schema-pair.mjs`, a manifest guard, so `self-verify` counts a broken pair as drift. It
checks that the pair resolves both ways and that every table, column, enum type and enum label in
the DDL appears in the twin. A repo with no `database/schema/` passes.

It does not check whether the types agree, which needs a parser per language and belongs to the
stack. It does not flag a twin field with no column, because a typed module may carry input shapes
and derived fields.

## Revisit when

A stack ships a generator plus a drift check that makes one side truly derivable; the rule then fixes
the direction. Or a repo arrives whose database is governed by someone else, which this does not
cover.

## Related

- R19 and R24 in [`standard/SPEC.md`](../../standard/SPEC.md)
- [ADR-012](ADR-012-in-repo-instructions-are-the-source-of-truth.md) - in-repo instructions are the source of truth
- [ADR-018](ADR-018-history-lives-in-the-changelog.md) - the schema file carries no change log either
