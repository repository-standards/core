# ADR-034: Embargoed work is a private mirror of the repo, not an exemption from R3

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-06 |
| **Author** | bodurkalukasz |
| **Tags** | security, knowledge |

## Context

R3 puts project knowledge in the repo, R11 puts a capability's code and spec in one pull
request, and R15 puts intents in the backlog. In a **public** repo, following all three
publishes an unfixed vulnerability the moment someone starts fixing it. The same goes for a
customer's confidential detail or an unannounced commercial move.

Teams do not argue with a rule like that. They develop the fix in a private fork with no spec,
record or backlog item, and none of it is ever written down.

## Options considered

- **An "unless confidential" clause on R3, R11 and R15.** Rejected: three separate holes, each
  readable as a licence to keep knowledge out of the repo, and none says the material comes
  back.
- **An `embargo` kind in the manifest's `exceptions`.** Rejected: an exception is a standing
  deviation that lowers the adoption percentage. An embargo is a temporary state of one piece of
  work in a repo that is otherwise aligned.
- **A private mirror of the repo, for a bounded period** (chosen).

## Decision

Embargoed work is **deferred publication of repo content, not knowledge kept outside a repo**.
It may live in a private mirror, normally the platform's private security-advisory fork, and it
rejoins the mainline when the embargo lifts.

R3 in [the spec](../../standard/SPEC.md) carries the rule and its limits. The
[security baseline](../method/security-baseline.md) asks each repo where its embargoed work
lives and who lifts it.

## Consequences

- Only R3 changed. R11 and R15 are satisfied inside the mirror.
- Disclosure is a merge, because the spec, record and backlog item already exist.
- A mirror is a second remote, and the merge back can conflict. Only public repos pay this, and
  only while an embargo is live.
- Nothing mechanical checks that an embargo lifted.

## Confirmation

Validation case `SEC-02`. Whether an embargo is legitimate and lifted on time is review only.

## Revisit when

An adopting repo reports that the merge back was impractical: a conflicted rejoin, or a private
fork that cannot host the tooling the standard requires.

## Related

R3 (the clause), R11, R15, R19 and the security baseline's embargo axis; validation case
`SEC-02`.
