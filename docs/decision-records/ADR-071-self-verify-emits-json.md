# ADR-071: `self-verify --json` is the machine-readable verdict

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | self-verify, integration |

## Context

`self-verify` prints its verdict for a human. Anyone who wants the drift number across many
repositories has to scrape a sentence. Formats a consumer might expect already exist: SARIF 2.1.0, a
JSON Schema for the manifest, OpenSSF Gemara. Each is a compatibility surface with its own breakage
rules.

## Options considered

- **A - No machine format.** Rejected: the exit code and the last line stay the only integration.
- **B - A plain JSON verdict (chosen).** The same numbers and findings the human report prints.
- **C - SARIF or Gemara first.** Rejected: a larger surface, and no consumer has asked for it.

## Decision

B. `self-verify --json` prints one JSON object with the human run's numbers and findings, and exits
with the same code. The keys are listed in
[`specs/verify-engine/spec.md`](../../specs/verify-engine/spec.md).

New keys may be added. An existing key is not renamed or removed without a superseding record.

SARIF, a manifest JSON Schema and Gemara are declined until a consumer asks for one. Each would be a
transform of this object.

## Consequences

- The number can be fetched instead of read.
- The JSON shape becomes a contract, so it carries only what the human report already states.

## Confirmation

The drift test runs `--json` against a fixture and checks the keys and the exit code.

## Revisit when

- A named consumer asks for SARIF, a published JSON Schema or Gemara output.
- A key proves wrong for that consumer. Changing it needs a superseding record.
