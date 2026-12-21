One line naming the exact Node version the repo's checks run on: `24.18.0`.

> **Example.** A new teammate clones the repo and runs `nvm use`. They get the same Node the
> shipped checks were tested against and the shipped workflows pin, so `self-verify` behaves
> on their laptop as it does everywhere else.

## What it is for

The checks need no packages, but they do need a runtime. Naming it exactly means it changes
only through a pull request someone can read - never on its own. A range like `lts/*`
resolves to something else in six months, and the same commit that passed yesterday fails
today with nothing in the history to explain it.

## What it is not for

- A range, an alias or a codename. `lts/*`, `>=20` and `iron` all defeat the point.
- Your personal preference. This is what the repo is verified against.

If your repo really runs a different Node, change the line and record it as a deliberate
exception in your manifest, so the next update does not report it as drift:

```json
{ "kind": "content", "match": ".nvmrc", "reason": "this repo runs Node 22" }
```

## Decisions behind it

- Everything a repo consumes is pinned exact and moves by a reviewed diff -
  [R21](../../standard/SPEC.md).
- The checks run on Node alone, with no dependencies -
  [ADR-070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md).
