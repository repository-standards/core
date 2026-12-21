The tracking plan: every event your product records about how it is used, named once, in
one table.

> **Example.** The approvals dashboard drops to zero overnight. Nothing broke - someone
> renamed the event in code and nowhere else. With the plan in the repo you ask the agent to
> check the emitted names against it, and the mismatch shows up in a minute. The fix keeps
> the old row with a migration note, so the dashboards downstream can follow.

## What it is for

Keeping an event name meaning the same thing in six months and across services. The file's
own rules do the work:

- An event is listed here **before** the code emits it. One that is not in the plan is a
  bug, not telemetry.
- Adding, renaming or removing an event changes this file in the same pull request.
- Names follow `domain.object_action`, such as `booking.payment_captured`.
- Every event names the KPI that reads it. No KPI, no event.

Each row holds the event, the exact moment it fires, its properties with types, the KPI it
feeds, and an owner.

## What it is not for

Dashboards - they live in the analytics tool; link them. And not events collected "just in
case": collection costs privacy, noise and money, so an event nobody reads gets removed.

## Decisions behind it

- It ships in the `scale` profile, so it arrives when the practice does, not on day one -
  [ADR-040](../decision-records/ADR-040-the-scale-profile-binds-on-reach-not-headcount.md).
