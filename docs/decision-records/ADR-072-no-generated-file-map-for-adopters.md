# ADR-072: An adopted repo gets no generated file map

| | |
| --- | --- |
| **Status** | Proposed |
| **Date** | 2026-12-21 |
| **Author** | Łukasz Bodurka (drafted by the agent on the owner's instruction, awaiting ratification) |
| **Tags** | documentation, adoption |

## Context

`docs/file-map.md` in this repo is generated from the manifest by `tools/file-map.mjs`. An adopted
repo has the same orientation problem and gets no map. That came from where the generator was
written, not from a decision.

## Options considered

- **A - Ship the generator, a manifest entry and a freshness check.** Rejected: a stale map is worse
  than none, so every adopter would run one more guard and regenerate the map on every change to a
  shipped path.
- **B - Ship nothing new (chosen).**

## Decision

B. An adopter already has two maps: the repo map in `AGENTS.md`, which they fill, and
`standard.manifest.json`, where every entry carries its `purpose` and `rule`. A generated copy adds
a file to keep fresh and no new fact.

## Consequences

The asymmetry stays, now as a choice. This repo renders its map because it publishes it on the site.

## Confirmation

None needed: nothing ships, so nothing can drift.

## Revisit when

An adopter asks for a map the manifest and `AGENTS.md` do not give them, or an agent in an adopted
repo is seen misplacing files for lack of one.
