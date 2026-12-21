Checks that a fact stated in more than one place still says the same thing everywhere.

> **Example.** Your README says "12 skills". Someone adds a thirteenth and the sentence
> stays. If the fact is declared in `docs/facts.json` - its home is a count of the skill
> folders, its claim is that README sentence - `node scripts/facts-check.mjs` fails and
> names the file that now disagrees.

## What it is for

A count, a version, a command: some facts have to appear in several places, and nothing ties
the sentence to what it describes. So you declare it once. Each fact has a **home** - a
file to read, a number of files matching a glob, or a pattern matched in another file - and
a list of **claims**: a file and a pattern whose capture must equal the home.

A claim whose pattern matches nothing fails too. A sentence reworded past its pattern is no
longer covered, and silence would look exactly like agreement.

With no `docs/facts.json` the script has nothing to check and says so.

## What it is not for

Facts that live inside a binary file. Everything here reads text; a binary home is refused
by name, never guessed at. Point the fact at the text the artifact is built from.

It does not forbid restating a fact either. It makes the copies checked.

## Decisions behind it

- It runs on Node built-ins alone, like every core check -
  [ADR-070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md).
