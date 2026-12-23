# ADR-025: The standard is living - latest is the only target

| | |
| --- | --- |
| **Status** | Accepted; the channel in point 4 revised by ADR-068 - the npm package is the only update channel |
| **Date** | 2026-07-30 |
| **Author** | Łukasz Bodurka |
| **Tags** | versioning, distribution, philosophy, ecosystem |

## Context

The repo said two different things about versions. Its prose said "adopted by reference at the pinned
version", while every shipped link pointed at `main`. A review reported the links as the defect. The
owner decided the opposite: the links are right and the words were wrong.

## Options considered

- **A - Links anchored to a tag.** Freezes clients on stale method text and adds a re-pointing step to every update.
- **B - Version ranges between stack and core.** Already rejected in [ADR-022](ADR-022-stacks-linked-not-version-locked.md); a range models a lockstep that must not exist.
- **C - Latest first, with the pin as a bookmark.** Chosen.

## Decision

The standard is living, and every repo's target is always the latest.

1. **No version ranges or requirements anywhere**: not between stack and core, not in manifests, not
   on landings, not in prose.
2. **`.standards-version` is a bookmark.** It records the state a repo last aligned to, which makes an
   update a delta. It never names a version to stay at, and nothing may treat it as a compatibility
   constraint.
3. **References resolve at `main`.** The phrase is "adopted by reference from the living standard -
   always latest". Tags mark milestones for changelogs and update notices, never anchors for
   references.
4. **Staying current is a notification, not a lock.** Something tells the repo that the standard
   moved, and the repo's agent runs the update. Revised 2026-12-21 by
   [ADR-068](ADR-068-the-npm-package-is-the-only-update-channel.md): the npm package is the only
   channel.

## Consequences

- A repo can be behind but is never wrong for being behind.
- Historical records keep their "pinned version" wording, with a revision note.
- The cost: the text behind a link may be newer than the state the reader's repo last aligned to.

## Confirmation

Nothing version-shaped is checked, as ADR-022 decided. The phrase is greppable: a live surface that
says "by reference at the pinned version" is a defect.

## Revisit when

The update channel fails to keep repos moving. A repo could then stay behind indefinitely with
nothing telling it so, which reopens the case for some form of anchoring.

## Related

- [ADR-004](ADR-004-standard-decisions-by-reference.md) and [ADR-023](ADR-023-method-docs-live-beside-the-tree.md) - the by-reference records this revises
- [ADR-022](ADR-022-stacks-linked-not-version-locked.md) - no range between stack and core
- [ADR-068](ADR-068-the-npm-package-is-the-only-update-channel.md) - the update channel
