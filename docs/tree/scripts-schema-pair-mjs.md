Keeps a database schema and its typed twin - the Zod, Pydantic or similar module your code
goes through - from drifting apart.

> **Example.** Someone adds a `refund_reason` column to `database/schema/bookings.sql` and
> forgets the typed module beside it. `node scripts/schema-pair.mjs --block` fails and says
> which name the twin does not cover, before data arrives in a shape nothing expected.

## What it is for

The SQL says what exists; the typed module is what every read and write uses. They are meant
to match, and they stop matching one column at a time.

Each `.sql` file names its counterpart in a `pair: <path>` comment, and the counterpart
names it back. The script checks that link both ways, then checks that every table, column,
enum type and enum label in the SQL appears in the twin. Names match across styles, so
`created_at` equals `createdAt`.

By default it reads `database/schema/`. Use `--dir <path>` for another folder, or
`--file <path>` for a schema kept in one file. Without `--block` it only warns.

## What it is not for

It does not connect to your database, and it does not check that the types agree - only that
every name is covered. An extra field in the typed module is fine; input shapes and derived
fields belong there.

## Decisions behind it

- The schema lives in the repository with a typed twin -
  [ADR-027](../decision-records/ADR-027-the-database-schema-lives-in-the-repo-with-a-typed-twin.md).
