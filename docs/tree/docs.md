Everything the repository knows that is not code: what the product is, who it is for, what
was decided, what is still owed, and what to do when it breaks.

> **Example.** Someone asks "why Postgres?" and the answer lives in a chat thread from last
> spring. Here that answer is a record in `decision-records/`, the open work is a row in
> `backlog.md`, and the meeting notes behind both are an entry in `discovery/`. Nobody has to
> search, because each kind of knowledge has one place it can be.

## What it is for

Giving every kind of knowledge exactly **one home**, so writing something down is never a
question of taste and the agent always knows where to put it - and where to look.

A fact lives in one file and everything else links to it. Where a value really must be
repeated, the repeat is declared in `facts.json` and `facts-check` fails when the two stop
agreeing.

## What is inside

## What it is not for

- **Behaviour.** What the system does lives in `specs/`, because that is the knowledge
  checked against the code.
- **The method itself.** How adoption or the spec loop works is the standard's own manual.
  You read it at the source; you do not copy it in.

## Decisions behind it

- The method is read by reference, never vendored into your repo -
  [ADR-023](../decision-records/ADR-023-method-docs-live-beside-the-tree.md).
- Rules about working in the repo live in the repo, not in someone's memory or chat -
  [ADR-012](../decision-records/ADR-012-in-repo-instructions-are-the-source-of-truth.md).
