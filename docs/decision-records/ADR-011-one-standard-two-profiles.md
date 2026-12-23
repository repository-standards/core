# ADR-011: One standard, two profiles - core and scale - declared in the manifest

| | |
| --- | --- |
| **Status** | Accepted (2026-07-22); the trigger and the solo/enterprise framing revised by [ADR-040](ADR-040-the-scale-profile-binds-on-reach-not-headcount.md) - scale binds on what leaves the room, not on headcount, and CI is core |
| **Date** | 2026-07-22 |
| **Author** | Łukasz Bodurka |
| **Tags** | profiles, manifest, adoption, solo, enterprise |

## Context

The standard has to serve a one-person side project and a corporate repo. Some patterns pay off
everywhere: living specs, decision records, the agent entry point. Others only pay off when
people have to be coordinated. A solo adopter should not carry that ceremony, and the owner
ruled out a fork or a "light edition".

## Options considered

- **A - A separate light repo or branch.** Two artifacts drift, every fix lands twice, and
  moving from light to full becomes a migration.
- **B - Two prose checklists.** Cheap, but nothing enforces them and they drift from the real
  requirements.
- **C - A `profile` field on every manifest entry, verified per profile.** One source of truth.
  Each new entry has to declare its profile.

## Decision

**Option C.** Every entry in `standard.manifest.json` is `core` or `scale`. A repo states its
profile, and `self-verify --profile core|scale` counts drift against that subset. `solo` and
`team` stay accepted as deprecated aliases.

The principle for classifying an entry, as decided here:

> **Core is whatever keeps knowledge alive; scale is whatever coordinates people.**

[ADR-040](ADR-040-the-scale-profile-binds-on-reach-not-headcount.md) revised the trigger: scale
binds on what leaves the room, not on headcount, and CI is core. The mechanism is unchanged.
The current rule is R20 in [`SPEC.md`](../../standard/SPEC.md), and picking a profile is covered
in the [adoption guide](../method/adoption.md#core-or-scale).

## Consequences

- One repo serves both audiences, and changing profile is a flag plus a measured delta, not a
  re-adoption.
- The docs must resist explaining everything twice.

## Confirmation

Manifest entries carry `profile`, and `self-verify --profile core` skips the scale-only ones
and prints how many. A solo repo can reach drift 0 without them.

## Revisit when

A third audience appears, such as regulated industries needing an `audit` profile, or profile
flags start appearing on individual rules inside docs, a sign that two profiles are too coarse.

## Related

- [ADR-005](ADR-005-align-engine-is-a-manifest.md) - the manifest this extends.
