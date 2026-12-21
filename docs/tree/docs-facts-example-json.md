A worked example of `facts.json`: three declared facts that show the whole format on one
screen. Reference only - it is never checked.

> **Example.** Your README says "requires Node 22.4.0" and `.nvmrc` says the same, and you
> want a check to keep them honest. You open this file, see the entry that does exactly
> that - a `home` matched out of `.nvmrc`, a `claims` pattern for the README - and write
> your own `docs/facts.json` in that shape.

## What it is for

Getting past the blank file. The register is a small schema with regular expressions in it,
and nobody guesses that unaided. The example shows three kinds of home:

- a value **matched** out of a file (the Node version in `.nvmrc`),
- a **count of files** matching a glob (deployable services),
- a **count of matches** inside one file (error codes in an API spec).

## What it is not for

Your repository's facts. Do not rename this file or copy its placeholder entries: they
point at files you may not have. Write `docs/facts.json` from scratch once you have a first
fact worth declaring, and leave this one as it shipped.

## Decisions behind it

- It sits beside the real file, not inside it as a commented block, because `facts-check`
  reads `facts.json` and an example living in there could be enforced by accident.
- What the register is for is on the [`facts.json`](docs-facts-json.md) page.
