# ADR-072: An adopted repo gets no generated file map

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | documentation, adoption |

## Context

`docs/file-map.md` here is generated from the manifest by `tools/file-map.mjs`. An adopted
repo has the same orientation problem and gets nothing - an asymmetry that came from where
the generator happened to be written, not from a decision.

## Options considered

- **A. Ship the generator (`scripts/`), a manifest entry and a freshness check.** A stale map is
  worse than none, so staleness would have to count as drift, adding a guard every adopter
  runs and a regenerate step to every change that touches a shipped path.
- **B. Ship nothing new (chosen).**

## Decision

B. The adopter's orientation already has two homes: `AGENTS.md`'s repo map, which the adopter
fills, and `standard.manifest.json`, whose every entry carries its `purpose` and `rule` - the
same data the map would render. A generated copy of the manifest adds a file to keep fresh and
no fact the manifest lacks. Reopen when an adopter asks for the rendered map, the same
evidence bar `OPS-1` holds.

## Consequences

- The `folder-readmes` doubt "an adopted repo gets no map" is answered: deliberately, with the
  manifest as the map.
- The asymmetry stays, now as a choice: this repo renders its map because it publishes it on
  the site.

## Confirmation

None needed beyond this record: nothing ships, so there is nothing to drift.

## Revisit when

An adopter asks for a map the manifest and `AGENTS.md` do not give them, or an agent in an adopted repo is observed misplacing files for lack of one.
