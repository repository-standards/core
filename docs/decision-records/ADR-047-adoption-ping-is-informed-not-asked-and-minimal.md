---
status: Accepted, revised by ADR-075 (the ping is asked, and once per adoption; payload and endpoint stand)
date: 2026-08-10
---

# ADR-047: the adoption ping is informed, not asked, and carries the minimum that still means something

## Context

Nobody could say how many repositories run this standard. `PRODUCT.md` and the README claim real
use, and a skeptic had no count to check that against.

## Options considered

- **GitHub code search for `.standards-version`.** Needs no code, but sees only public
  repositories, and most adopters are private. Rejected as the main source.
- **Ask first.** Rejected at the time: almost nobody answers a voluntary prompt.
- **Send automatically and say so.** Chosen, then reversed by ADR-075.

## Decision

`align-to-standards` sends one ping when an adoption completes. The payload is exactly this:

```json
{
  "event": "adoption_completed",
  "stack": "node",
  "standards_version": "1.4.0",
  "drift": 0,
  "fully_aligned": true,
  "date": "2026-08-10"
}
```

No repository name, organisation, URL or free text. The date has no time of day. No identifier
persists between pings, because a stable one would show that the same repository came back.

`REPOSTDS_NO_TELEMETRY=1` turns the ping off. It goes to a Cloudflare Worker on the free address
`https://stats.repositorystandards.workers.dev` and is stored in one append-only D1 table. A
plain counter was rejected because it loses the spread of `drift`.

Revised 2026-12-22 by [ADR-075](ADR-075-nothing-is-sent-without-a-yes-to-what-is-sent.md): the
ping is asked, once per adoption. Payload, endpoint and storage stand.

## Consequences

- The maintainer deploys and runs a small service outside this repository's CI.
- The address is not on the project's domain. Cloudflare refused a bare subdomain, and moving the
  whole DNS zone was too much for this.

## Confirmation

The POST body in `skills/align-to-standards/steps.md` matches the schema with no extra keys, and
the Worker stores only those fields, with no IP or headers.

## Revisit when

- The free address has proven the mechanism works. Then the custom domain is open again.
- The payload needs any other field, above all a free-text one.

## Related

- [ADR-045](ADR-045-record-run-feeds-the-existing-corpus-consent-gated.md) - `record-run`, a
  separate mechanism that collects evidence rather than a count.
- [`services/adoption-stats/`](../../services/adoption-stats/README.md) - the service.
