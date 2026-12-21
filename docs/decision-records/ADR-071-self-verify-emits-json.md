# ADR-071: `self-verify --json` is the machine-readable verdict

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | self-verify, integration |

## Context

`self-verify` prints a drift number and human-readable lines. A fleet owner who wants the
number across many repositories has to scrape a sentence. The formats a consumer might
expect each exist - SARIF 2.1.0 for code-hosting UIs, a JSON Schema for the manifest,
OpenSSF Gemara for control catalogues - and each is a compatibility surface with its own
breakage rules.

## Options considered

- **A. No machine format.** The CI exit code and the last line stay the integration.
- **B. A plain JSON verdict (chosen).** The same numbers and findings the human report prints.
- **C. SARIF or Gemara first.** A larger surface, chosen before any consumer has asked for it.

## Decision

B. `self-verify --json` prints one JSON object - `drift`, `adopted`, `applicable`,
`excepted`, `notRun`, `percent`, the yardstick (`manifest`, `stack+skeleton` or `skeleton`),
the manifest version, and every finding with its status, name and message - and exits with the
same code as the human run. New keys may be added; an existing key is not renamed or removed
without a superseding record. SARIF, a manifest JSON Schema and Gemara are declined until a
consumer asks for one; each would be a transform of this object.

## Consequences

- The number can be fetched instead of read, which is the expectation GitHub's community
  profile API has set.
- The JSON shape becomes a contract. That is why it carries only what the human report already
  states.

## Confirmation

The drift test runs `--json` against a fixture and checks the keys and the exit code.

## Revisit when

A named consumer asks for SARIF, a published JSON Schema, or Gemara output, or a key the object carries proves wrong for that consumer. The first reopens the declined formats; the second needs a superseding record, because keys are never renamed or removed silently.
