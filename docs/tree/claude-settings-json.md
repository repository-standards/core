The agent's permission baseline: which commands are refused outright, which need your yes,
and which guards run before any tool does.

> **Example.** The agent tries `npm publish`. It is on the `deny` list, so it never runs.
> It tries `gh pr merge` - that is on `ask`, so you get a prompt. And every shell command
> first passes through `.claude/hooks/guards.sh`, which catches what a pattern cannot, such
> as a write aimed at a remote database.

## What it is for

Drawing the line on purpose. An agent that asks about everything gets waved through by
reflex; one that asks about nothing eventually does what you would have stopped.

The file is what makes the guards real: a hook that is not wired here never fires. That is
why `self-verify` requires two keys to be present - `permissions.deny` and
`hooks.PreToolUse`.

## What is inside

- `deny` - never, whoever asks: force-push, recursive delete, publishing, migration CLIs,
  reading `.env` files and keys.
- `ask` - worth a pause: deploys, database clients, pushing, merging a pull request.
- `hooks.PreToolUse` - `guards.sh` on every shell command, and `elicitation-guard.mjs` on
  writes.

## What it is not for

- Rules that need judgment. A pattern matches a command string; it does not know which host
  is being written to. That belongs in a hook.
- Secrets or machine-specific paths. The file is committed.
- Replacing your own settings. It is merged into what you have.

## Decisions behind it

- Agent access to remote databases is write-blocked by this baseline -
  [R19](../../standard/SPEC.md).
- Asking you is enforced by a hook, not left to the agent's word -
  [ADR-054](../decision-records/ADR-054-asking-is-a-mechanism-with-provenance-not-an-instruction.md).
