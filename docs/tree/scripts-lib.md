Helpers that more than one check needs. Each question - "does this path match that
glob?", "is this file still waiting for review?" - is answered in exactly one place.

> **Example.** `spec-guard` and `facts-check` both need to know whether `**/payment/**`
> matches a file. Each used to carry its own copy of that logic, and both copies had the same
> bug: `payment/index.ts` did not match, so a change to payment code passed `spec-guard`
> without its spec. Now both import `glob.mjs` - one implementation, one test, one fix.

## What it is for

Keeping two checks from answering the same question differently. You never run anything in
here yourself; the scripts in `scripts/` import it.

## What it is not for

Your own utilities. Anything your product needs lives in your code; this folder is replaced
whole on every update.

## Decisions behind it

- The checks run on Node built-ins alone, so a helper is shared code, not a dependency -
  [ADR-070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md).
- [ADR-057](../decision-records/ADR-057-a-drafted-artifact-says-so-at-the-top.md) - the review
  marker `needs-review.mjs` reads.
