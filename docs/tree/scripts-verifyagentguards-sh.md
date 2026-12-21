The test for the hooks. It fires real commands at every guard in `.claude/hooks/` and
checks that each one refuses what it should and allows what it should.

> **Example.** You edit `no-remote-db-writes.sh` and leave a syntax error behind. The hook
> now crashes on every call - and blocks nothing. Run `bash scripts/verifyAgentGuards.sh`:
> the guard is reported as broken, not as "allowed", and CI fails until it is fixed.

## What it is for

A guard prints only when it refuses. So a broken guard is silent: it stops protecting, and
the repository looks exactly like one where nothing dangerous was tried. This script is the
only signal.

It checks both directions - a guard that refuses everything fails here too. A denial must
be the exact deny answer Claude Code obeys; a crash or stray error output counts as broken.
The cases include the tricky shapes: chained commands, and a host named
`localhost.evil.example.com` that only looks local.

Run it after any change under `.claude/hooks/`. CI runs it in the `spec-guard` workflow. It
needs `jq`.

## What it is not for

Testing your product, or the Node checks in `scripts/`. It covers the agent hooks and
nothing else.

## Decisions behind it

- The guards it tests depend on nothing but the shell and Node -
  [ADR-070](../decision-records/ADR-070-core-guards-stay-self-contained-tools-come-through-a-stack.md).
- One of them, the asking guard, comes from
  [ADR-054](../decision-records/ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md).
