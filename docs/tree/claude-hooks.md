Small scripts that run **before** the agent does something, and stop it when that something
must not happen. A linter tells you afterwards; a hook refuses up front.

> **Example.** The agent decides to "clean up" a branch with `git push --force`.
> `no-force-push.sh` refuses the command before it runs, and the agent has to ask you instead.
> Another one: you asked the agent to set up the product file, but it never asked you who the
> product is for. `elicitation-guard.mjs` blocks the write until that question was actually
> put to you - an agent saying "I asked" in its own text does not count.

## What it is for

Mistakes where "be careful" is not a control: a write to a production database, a
force-push over someone's work, a CI secret changed, a document filled with the agent's
guesses instead of your answers. The refusal costs ten seconds; the mistake costs a restore
or a week of building on a wrong assumption.

Every guard **fails closed** - if it cannot run, it denies instead of waving the command
through. And because a guard only prints when it refuses, a broken one would be silent, so
`scripts/verifyAgentGuards.sh` fires each of them with real commands after any change here.

## What it is not for

Style, formatting, or anything a CI check can catch after the fact. A hook earns its place
only when the action is irreversible or the damage lands before review could see it.

## Decisions behind it

- Asking you is a mechanism, not an instruction the agent may skip -
  [ADR-054](../decision-records/ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md),
  specified in [Elicitation](../../specs/elicitation/spec.md).
- The guards depend on nothing but the shell and Node -
  [ADR-070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md).
