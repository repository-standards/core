The compliance run. It reads `standard.manifest.json`, checks your repository against every
entry, and prints one number: **drift**, how many required entries are unmet.

> **Example.** After an update, someone deletes a skill they thought was unused. Run
> `node scripts/self-verify.mjs`: the skills entry is reported as drift, the run exits 1,
> and the pull request cannot go green until the file is back or the deviation is recorded
> as an exception with a reason.

## What it is for

Making "this repo follows the standard" a claim anyone can check in seconds. It verifies
that required files exist, that files the standard ships verbatim still have the standard's
content, that merged files kept their required keys, that required headings are present,
and that the guards pass.

It reports everything before exiting, never just the first failure. Useful flags:

- `--warn` - always exit 0; the drift number does not change.
- `--profile core|scale` - check one profile's entries.
- `--json` - print the verdict as one JSON object.

## What it is not for

Judging quality. It can tell that a decision record exists, not that it records a real
decision. It warns about template placeholders left unfilled, but never counts them as
drift - that part stays with review.

## Decisions behind it

- The manifest is the contract; the script only reads it -
  [ADR-005](../decision-records/ADR-005-align-engine-is-a-manifest.md).
- A repository conforms at drift 0 -
  [ADR-073](../decision-records/ADR-073-conformance-is-drift-zero-the-percentage-summarises.md).
- The JSON output - [ADR-071](../decision-records/ADR-071-self-verify-emits-json.md).
- Specified in [Verify engine](../../specs/verify-engine/spec.md).
