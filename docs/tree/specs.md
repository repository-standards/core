What the system does now, written down one capability at a time. When a spec and the code
disagree, one of them is a bug.

> **Example.** You say *"guests should be able to cancel up to 24 hours before check-in"*.
> The agent does not open `specs/017-cancellation/`; it edits `specs/bookings/spec.md` in
> place. The code change and the spec change land in the same pull request, and
> `spec-guard` refuses a pull request that moves booking code without its spec.

## What it is for

Being the single description of behaviour that stays true. Ticket-shaped specs describe a
change, so six months later nothing describes the system. A spec per capability is edited
every time that capability changes, so it is always the current answer - for a reviewer, a
new teammate, or the agent about to build on it.

You rarely write one by hand. The `spec-*` skills draft it, ask what they cannot infer, and
check at the end that spec, code and tests agree.

## What is inside

## What it is not for

- Tickets. No `specs/001-booking/`; `scripts/spec-structure.mjs` blocks that shape.
- Pages and routes. One concept shown on three screens is still one spec.
- Versions. No `payments-v2` - a change edits the existing spec.
- History. Git holds how it used to work; the spec holds how it works.

## Decisions behind it

- Specs are organised by capability, never per ticket or per page -
  [ADR-002](../decision-records/ADR-002-specs-by-capability.md).
- A spec names the role it serves and carries job stories -
  [ADR-064](../decision-records/ADR-064-roles-modes-and-job-stories-replace-personas.md).
