# ADR-031: One domain, and the URL says which surface you are on

| | |
| --- | --- |
| **Status** | Accepted |
| **Date** | 2026-08-03 |
| **Author** | bodurkalukasz |

## Context

The core and each stack repository build their own landing page and documentation site with the
same generator. With one stack that is four surfaces, and nothing decided where they live. The
switcher in the header hardcoded "here" on the core, which was wrong on every page a stack
would build.

## Options considered

- **A - a domain per repository** (`node.repositorystandards.com`). Rejected: it splits search
  authority, adds DNS and certificate work per stack, and turns every cross-link into an
  off-site link.
- **B - a path per repository, docs under it** (`/node/`, `/node/docs/`). Rejected: a reader has
  to pick a stack before they can find any documentation.
- **C - surface first, stack second** (chosen). Documentation is one tree with the stacks
  inside it.

## Decision

**One domain, `repositorystandards.com`, with the surface first in the path.**

| URL | What is there |
|---|---|
| `/` | the core's landing page |
| `/docs/` | the core's documentation |
| `/node/` | the Node stack's landing page |
| `/docs/node/` | the Node stack's documentation |

A site knows only its `site_root` and `base_path`, and the switcher works out "here" from them.
This repository publishes every surface: the workflow walks `stacks.json` and builds each
registered stack into its own prefix. Built output is never committed. The link rules that
follow from this layout are in [the web-surface spec](../../specs/web-surface/spec.md).

## Consequences

- Links between surfaces stay on one origin. A new stack costs a path and two config lines.
- The surfaces are joined at deploy, so no repository can check a link from one into another.
  This table is what keeps them consistent.
- The host must redirect `/docs` to `/docs/`. Without it, pages break.

## Confirmation

`tools/site-check.mjs` fails a page with a relative internal link. The publish workflow warns
about a registered stack it cannot reach. Nothing checks that `/docs/node/` serves the stack's
build; someone opens it after a deploy.

## Revisit when

A stack needs its own brand or domain for a reason that is not technical, such as a partnership
or a separate product identity. Wanting a shorter URL does not count.

## Related

- [ADR-025](ADR-025-the-standard-is-living-latest-is-the-target.md) - each repository is adopted
  at its own latest, so each builds separately.
- [ADR-014](ADR-014-one-authored-tree.md) - one authored tree, where the path names the zone.
